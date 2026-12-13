import http from 'node:http';
import { calculateTieredPrice } from '../src/utils/pricing.js';
import admin from 'firebase-admin';

const PORT = Number(process.env.PORT || 8787);
const ALLOWED_ORIGIN = process.env.CORS_ORIGIN || '*';
const ORDER_API_PREFIX = '/api/orders';
const SHOULD_ENFORCE_APP_CHECK = process.env.NODE_ENV === 'production';

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault()
    });
  } catch {
    console.warn('Firebase Admin initialization failed. Order verification endpoints will be unavailable until application default credentials are configured.');
  }
}

const firestore = admin.apps.length ? admin.firestore() : null;
const appCheckService = typeof admin.appCheck === 'function' ? admin.appCheck() : null;

const sendJson = (res, statusCode, payload) => {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
    'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Firebase-AppCheck',
    'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
  });
  res.end(JSON.stringify(payload));
};

const readBody = async (req) => new Promise((resolve, reject) => {
  let raw = '';
  req.on('data', (chunk) => {
    raw += chunk;
  });
  req.on('end', () => {
    if (!raw) {
      resolve({});
      return;
    }

    try {
      resolve(JSON.parse(raw));
    } catch (error) {
      reject(error);
    }
  });
  req.on('error', reject);
});

const readBearerToken = (req) => {
  const header = req.headers.authorization || '';
  if (!header.startsWith('Bearer ')) {
    return '';
  }

  return header.slice(7).trim();
};

const readAppCheckToken = (req) => String(req.headers['x-firebase-appcheck'] || '').trim();

const toMoney = (value) => Number(Number(value || 0).toFixed(2));

const computeCartTotals = async (items = []) => {
  if (!Array.isArray(items) || items.length > 100) throw new Error('Invalid cart.');
  const quantities = new Map();
  for (const item of items) {
    const id = String(item?.id || '');
    const quantity = Number(item?.quantity);
    if (!id || id.includes('/') || !Number.isSafeInteger(quantity) || quantity < 1) throw new Error('Invalid product quantity.');
    const combined = (quantities.get(id) || 0) + quantity;
    if (combined > 10000) throw new Error('Contact the store for quantities above 10,000.');
    quantities.set(id, combined);
  }
  const normalizedItems = Array.from(quantities, ([id, quantity]) => ({id, quantity}));

  if (normalizedItems.length === 0) {
    throw new Error('Cart is empty.');
  }

  const resolvedItems = [];
  let subtotal = 0;

  for (const item of normalizedItems) {
    let product = null;

    if (firestore) {
      const productDoc = await firestore.collection('products').doc(item.id).get();
      if (productDoc.exists) {
        product = { id: productDoc.id, ...productDoc.data() };
      }
    }

    if (!product || product.isActive === false || !Number.isFinite(Number(product.price)) || Number(product.price) <= 0) {
      throw new Error(`Product ${item.id} is unavailable.`);
    }

    const tier = calculateTieredPrice(product.price, item.quantity);
    const unitPrice = tier.unitPrice;
    const lineTotal = tier.total;
    subtotal = toMoney(subtotal + lineTotal);

    resolvedItems.push({
      id: item.id,
      name: product.name || product.title || item.id,
      image: product.image || '',
      price: Number(product.price),
      unitPrice,
      discountPercent: tier.discountPercent,
      quantity: item.quantity,
      lineTotal
    });
  }

  const shippingFee = subtotal >= 500 ? 0 : 49;
  const tax = toMoney(subtotal * 0.05);
  const total = toMoney(subtotal + shippingFee + tax);

  return {
    items: resolvedItems,
    subtotal,
    shippingFee,
    tax,
    total
  };
};

const verifyAppCheckToken = async (req) => {
  const token = readAppCheckToken(req);

  if (!token) {
    if (SHOULD_ENFORCE_APP_CHECK) {
      throw new Error('Missing Firebase App Check token.');
    }
    return;
  }

  if (!appCheckService?.verifyToken) {
    if (SHOULD_ENFORCE_APP_CHECK) {
      throw new Error('App Check verification is unavailable on this server.');
    }
    return;
  }

  await appCheckService.verifyToken(token);
};

const createOrder = async (req, res) => {
  if (!firestore) {
    sendJson(res, 503, { error: 'Firestore is not configured for order processing.' });
    return;
  }

  try {
    await verifyAppCheckToken(req);

    const token = readBearerToken(req);
    if (!token) {
      sendJson(res, 401, { error: 'Missing Firebase authentication token.' });
      return;
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    const body = await readBody(req);
    const customer = body.customer || {};
    const paymentMethod = String(body.paymentMethod || '').toLowerCase();
    const paymentData = body.paymentData || {};
    const totals = await computeCartTotals(body.items || []);
    if (!Number.isFinite(Number(body.total)) || Math.abs(Number(body.total) - totals.total) > 0.01) {
      sendJson(res, 409, { error: 'Cart prices changed. Review the latest catalogue prices before ordering.' });
      return;
    }

    const shippingAddress = String(customer.shippingAddress || '').trim();
    const firstName = String(customer.firstName || '').trim();
    const lastName = String(customer.lastName || '').trim();
    const contact = String(customer.contact || '').trim();
    const verifiedEmail = String(decodedToken.email || customer.email || '').trim();

    if (!firstName || !lastName || !contact || !verifiedEmail || !shippingAddress) {
      sendJson(res, 400, { error: 'Missing required customer details.' });
      return;
    }

    if (!['upi', 'cod', 'card'].includes(paymentMethod)) {
      sendJson(res, 400, { error: 'Unsupported payment method.' });
      return;
    }

    if (paymentMethod === 'upi') {
      const providedAmount = toMoney(paymentData.amount);
      if (Math.abs(providedAmount - totals.total) > 0.01) {
        sendJson(res, 400, { error: 'Payment amount must match the server-calculated order total.' });
        return;
      }

      if (!String(paymentData.transactionId || '').trim()) {
        sendJson(res, 400, { error: 'UPI transaction ID is required.' });
        return;
      }
    }

    const now = new Date();
    const estimatedDeliveryDate = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString();
    const orderNumber = String(body.id || '').trim();
    if (!/^RE-[A-Z0-9]+-[A-F0-9-]{4,36}$/.test(orderNumber)) {
      sendJson(res, 400, { error: 'Invalid order reference.' });
      return;
    }
    const isCashOnDelivery = paymentMethod === 'cod';
    const isUpi = paymentMethod === 'upi';

    const orderDoc = {
      id: orderNumber,
      userId: decodedToken.uid,
      userEmail: verifiedEmail,
      date: now.toISOString(),
      updatedAt: now.toISOString(),
      estimatedDeliveryDate,
      estimatedDeliveryDaysMin: 2,
      estimatedDeliveryDaysMax: 4,
      items: totals.items,
      subtotal: totals.subtotal,
      shippingFee: totals.shippingFee,
      tax: totals.tax,
      total: totals.total,
      status: isCashOnDelivery ? 'Confirmed' : isUpi ? 'Pending Payment Verification' : 'Processing',
      paymentMethod,
      paymentStatus: isCashOnDelivery ? 'Pending (Cash on Delivery)' : isUpi ? 'Pending (UPI Payment)' : 'Pending',
      paymentData: isUpi
        ? {
            amount: totals.total,
            upiId: paymentData.upiId || '',
            transactionId: String(paymentData.transactionId || '').trim(),
            timestamp: paymentData.timestamp || now.toISOString()
          }
        : null,
      customer: {
        firstName,
        lastName,
        contact,
        email: verifiedEmail,
        shippingAddress
      }
    };

    const docRef = firestore.collection('orders').doc(orderNumber);
    const savedOrder = await firestore.runTransaction(async tx => {
      const existing = await tx.get(docRef);
      if (existing.exists) {
        const data = existing.data();
        if (data.userId !== decodedToken.uid) throw new Error('Order reference unavailable.');
        return data;
      }
      tx.create(docRef, orderDoc);
      return orderDoc;
    });

    sendJson(res, 200, {
      ok: true,
      orderId: docRef.id,
      orderNumber,
      total: savedOrder.total,
      paymentStatus: savedOrder.paymentStatus,
      status: savedOrder.status
    });
  } catch (error) {
    sendJson(res, 400, {
      error: error?.message || 'Failed to create order.'
    });
  }
};

// Note: GCS upload endpoints removed. Use Firebase Storage from the admin app for image uploads.

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': ALLOWED_ORIGIN,
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Firebase-AppCheck',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS'
    });
    res.end();
    return;
  }

  if (req.method === 'GET' && req.url === '/health') {
    sendJson(res, 200, { ok: true, firestore: !!firestore });
    return;
  }

  if (req.method === 'POST' && req.url === `${ORDER_API_PREFIX}/create`) {
    await createOrder(req, res);
    return;
  }
  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`GCS upload server listening on http://localhost:${PORT}`);
});
