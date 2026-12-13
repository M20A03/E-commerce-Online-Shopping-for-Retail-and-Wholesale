import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Search, ArrowRight, ShoppingCart } from 'lucide-react';
import { useCart, calculateTieredPrice } from '../context/CartContext';
import useProducts from '../hooks/useProducts';
import SEO from '../components/SEO';
import { optimizeImageUrl, handleImageError } from '../utils/imageOptimizer';
import './Storefront.css';
const currency = new Intl.NumberFormat('en-IN', {style:'currency',currency:'INR'});
export default function Wholesale() {
  const { products, isLoading, error } = useProducts();
  const { addToCart, cart } = useCart();
  const [query,setQuery] = useState('');
  const [selectedId,setSelectedId] = useState('');
  const [qty,setQty] = useState(10);
  const eligible = useMemo(()=>products.filter(p=>Number.isFinite(Number(p.price)) && Number(p.price)>0),[products]);
  const matches = useMemo(()=>eligible.filter(p=>[p.name,p.brand,p.category].join(' ').toLowerCase().includes(query.trim().toLowerCase())),[eligible,query]);
  const product = eligible.find(p=>String(p.id)===selectedId);
  const validQty = Number.isSafeInteger(qty) && qty>=1 && qty<=10000;
  const existingQty = product ? Number(cart.find(item=>item.id===product.id)?.quantity || 0) : 0;
  const quote = product && validQty ? calculateTieredPrice(product.price,qty) : null;
  const combined = product && validQty ? calculateTieredPrice(product.price,qty+existingQty) : null;
  return <div className="re-storefront re-shell re-section re-wholesale-page">
    <SEO title="Wholesale order planner | Roshan Enterprises" description="Compare quantity-based wholesale prices for grocery and household products." canonicalPath="/wholesale"/>
    <Link className="re-text-link" to="/categories">← Back to collections</Link>
    <header className="re-planner-heading"><p className="re-eyebrow"><Package size={16}/> WHOLESALE DESK</p><h1>Plan your bulk purchase.</h1><p>Select a catalogue product, compare quantity tiers and estimate your order. Prices use the store's existing cart pricing rules.</p></header>
    <div className="re-planner">
      <section className="re-panel"><h2>01 / Choose a product</h2><div className="re-hero-search"><Search size={18}/><input aria-label="Find wholesale products" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search catalogue…"/></div>
      {error && <p role="status" className="re-notice">Catalogue refresh unavailable. Confirm current prices with the store.</p>}
      <div className="re-planner-list">{matches.map(p=><button key={p.id} type="button" className={'re-planner-product'+(String(p.id)===selectedId?' selected':'')} aria-pressed={String(p.id)===selectedId} onClick={()=>setSelectedId(String(p.id))}><img src={optimizeImageUrl(p.image||p.images,160)} alt="" loading="lazy" onError={e=>handleImageError(e,'/products/t1.jpg')}/><span><strong>{p.name}</strong><small>{p.brand || p.category}</small></span><b>{currency.format(Number(p.price))}</b></button>)}</div>
      {!matches.length && <p role="status">{isLoading?'Loading catalogue…':'No matching products.'}</p>}</section>
      <section className="re-panel re-quote"><h2>02 / Configure quantity</h2>{product ? <><h3>{product.name}</h3><p>Retail unit price: {currency.format(Number(product.price))}</p><div className="re-qty-presets">{[1,10,50,100].map(n=><button type="button" key={n} aria-pressed={qty===n} onClick={()=>setQty(n)}>{n} units</button>)}</div><label htmlFor="wholesale-qty">Quantity to add</label><input id="wholesale-qty" type="number" min={1} max={10000} step={1} value={Number.isNaN(qty)?'':qty} onChange={e=>setQty(e.target.value===''?NaN:Number(e.target.value))}/>{quote ? <div className="re-quote-summary" aria-live="polite"><span>{quote.tierName}</span><strong>{currency.format(quote.total)}</strong><dl><div><dt>Unit price</dt><dd>{currency.format(quote.unitPrice)}</dd></div><div><dt>Tier discount</dt><dd>{quote.discountPercent}%</dd></div><div><dt>Estimated savings</dt><dd>{currency.format(quote.savings)}</dd></div>{existingQty>0&&<div><dt>Combined cart line ({qty+existingQty} units)</dt><dd>{currency.format(combined.total)}</dd></div>}</dl></div>:<p role="status">Enter a whole quantity from 1 to 10,000.</p>}<button type="button" disabled={!validQty || qty+existingQty>10000} onClick={()=>addToCart(product,qty)} className="re-button re-primary"><ShoppingCart size={18}/> Add quantity to cart</button><Link to="/cart" className="re-text-link">Review shopping cart <ArrowRight size={16}/></Link></>:<p>Select a product to see its pricing breakdown.</p>}<p className="re-notice">Estimates exclude delivery and other checkout charges. Bulk stock and final pricing must be confirmed before purchase.</p></section>
    </div><div className="re-end"><div><h2>Need a larger or mixed order?</h2><p>Speak to the store about requirements and availability.</p></div><Link className="re-button re-outline" to="/contact">Contact store <ArrowRight size={18}/></Link></div>
  </div>;
}
