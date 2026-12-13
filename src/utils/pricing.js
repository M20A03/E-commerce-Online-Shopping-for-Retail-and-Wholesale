export const calculateTieredPrice = (basePrice, quantity) => {
  const price = Number(basePrice) || 0;
  const qty = Number(quantity) || 1;

  if (qty >= 100) {
    const discounted = price * 0.80;
    return {
      unitPrice: Number(discounted.toFixed(2)),
      originalUnitPrice: price,
      discountPercent: 20,
      tierName: 'Tier 3 (100+ Mega Bulk)',
      total: Number((discounted * qty).toFixed(2)),
      savings: Number(((price - discounted) * qty).toFixed(2))
    };
  }

  if (qty >= 50) {
    const discounted = price * 0.88;
    return {
      unitPrice: Number(discounted.toFixed(2)),
      originalUnitPrice: price,
      discountPercent: 12,
      tierName: 'Tier 2 (50+ Wholesale)',
      total: Number((discounted * qty).toFixed(2)),
      savings: Number(((price - discounted) * qty).toFixed(2))
    };
  }

  if (qty >= 10) {
    const discounted = price * 0.94;
    return {
      unitPrice: Number(discounted.toFixed(2)),
      originalUnitPrice: price,
      discountPercent: 6,
      tierName: 'Tier 1 (10+ Wholesale)',
      total: Number((discounted * qty).toFixed(2)),
      savings: Number(((price - discounted) * qty).toFixed(2))
    };
  }

  return {
    unitPrice: price,
    originalUnitPrice: price,
    discountPercent: 0,
    tierName: 'Retail',
    total: Number((price * qty).toFixed(2)),
    savings: 0
  };
};
