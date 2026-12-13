import { useMemo, useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Package, ShoppingBag, Store, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import useProducts from '../hooks/useProducts';
import SEO from '../components/SEO';
import { optimizeImageUrl, handleImageError } from '../utils/imageOptimizer';
import './Homepage.css';
import './Storefront.css';

function categoryImage(category, products) {
  const item = products.find(p => p.category === category.id && (p.image || p.images));
  return item ? optimizeImageUrl(item.image || item.images, 480) : null;
}

export default function Home() {
  const { products, categories, isLoading, error } = useProducts();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const track = useRef(null);
  const deals = useMemo(() => products.filter(p => Number(p.price) > 0 && Number(p.originalPrice) > Number(p.price)).slice(0, 8), [products]);
  const featured = useMemo(() => [...products].sort((a,b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured))).slice(0, 12), [products]);
  const recent = useMemo(() => {
    try { const ids = JSON.parse(localStorage.getItem('lumi-recently-viewed') || '[]'); return Array.isArray(ids) ? ids.map(id => products.find(p => String(p.id) === String(id))).filter(Boolean).slice(0,4) : []; } catch { return []; }
  }, [products]);
  function scrollProducts(direction) {
    if (!track.current) return;
    track.current.scrollBy({left: direction * Math.max(220, track.current.clientWidth * .75), behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  function submitSearch(event) {
    event.preventDefault();
    navigate('/categories' + (search.trim() ? '?q=' + encodeURIComponent(search.trim()) : ''));
  }
  return <div className="re-storefront">
    <SEO title="Roshan Enterprises | Retail & Wholesale, Dhanbad" description="Discover cooking oils, tea and household essentials. Shop individual packs or plan bulk purchases in Dhanbad." canonicalPath="/" />
    <section className="re-hero">
      <div className="re-shell re-hero-grid">
        <div className="re-hero-copy">
          <p className="re-eyebrow"><MapPin size={14} aria-hidden="true"/> DHANBAD · JHARKHAND</p>
          <h1>Everyday essentials.<br/><em>Exceptional value.</em></h1>
          <p className="re-lead">From your kitchen to your business. Discover a curated range of cooking oils, tea and household essentials, with retail and quantity-based wholesale pricing.</p>
          <div className="re-actions"><Link className="re-button re-primary" to="/categories">Shop collections <ArrowRight size={18}/></Link><Link className="re-button re-outline" to="/wholesale">Buy in bulk</Link></div>
          <form className="re-hero-search" role="search" onSubmit={submitSearch}><Search size={19} aria-hidden="true"/><input aria-label="Search the product catalogue" placeholder="Find oils, tea, detergents…" value={search} onChange={e=>setSearch(e.target.value)} maxLength={120}/><button type="submit" aria-label="Search"><ArrowRight size={20}/></button></form>
        </div>
        <div className="re-hero-visual">
          <div className="re-hero-products">{featured.filter(p=>p.image || p.images).slice(0,3).map((p,i)=><Link to={"/products/"+encodeURIComponent(p.id)} key={p.id} className={"re-hero-product re-hero-product-"+i}><img src={optimizeImageUrl(p.image || p.images, 600)} alt={p.name} fetchPriority={i===0?"high":"auto"} loading="eager" decoding="async" onError={e=>handleImageError(e)}/><span>{p.name}</span></Link>)}{!featured.some(p=>p.image || p.images)&&<div className="re-hero-empty"><span>ROSHAN ENTERPRISES</span><strong>Cooking oils, tea & household essentials.</strong></div>}</div>
          <div className="re-hero-caption"><span>THE ROSHAN COLLECTION</span><span>Retail · Wholesale</span></div>
        </div>
      </div>
    </section>
    <div className="re-service-band"><div className="re-shell re-service-grid"><span><ShoppingBag size={20}/> Everyday retail</span><span><Package size={20}/> Quantity-based pricing</span><Link to="/track-order"><Store size={20}/> Track your order <ArrowRight size={14}/></Link></div></div>
    <section className="re-shell re-section" aria-labelledby="collection-title">
      <div className="re-section-head"><div><p className="re-eyebrow">THE CATALOGUE</p><h2 id="collection-title">Shop by collection.</h2></div><Link className="re-text-link" to="/categories">All products <ArrowRight size={16}/></Link></div>
      {isLoading ? <p role="status">Loading collections…</p> : categories.length ? <div className="re-collection-grid">{categories.map((cat,i)=><Link className="re-collection" key={cat.id} to={'/categories?cat='+encodeURIComponent(cat.id)}><div className="re-collection-media">{categoryImage(cat,products) ? <img src={categoryImage(cat,products)} alt="" loading="lazy" decoding="async" onError={e=>handleImageError(e)}/> : <span className="re-category-empty">{cat.name}</span>}</div><div className="re-collection-label"><div><small>{String(i+1).padStart(2,'0')} / COLLECTION</small><h3>{cat.name}</h3><span>{products.filter(p=>p.category===cat.id).length} products</span></div><ArrowRight size={23}/></div></Link>)}</div> : <p role="status">{error ? 'Catalogue unavailable. Please try again later.' : 'New collections will appear here as products become available.'}</p>}
    </section>
    <section className="re-shell re-section" aria-labelledby="featured-title"><div className="re-section-head"><div><p className="re-eyebrow">DISCOVER</p><h2 id="featured-title">Explore the essentials.</h2></div><div className="re-track-controls"><button type="button" aria-label="Previous products" onClick={()=>scrollProducts(-1)}><ChevronLeft size={22}/></button><button type="button" aria-label="Next products" onClick={()=>scrollProducts(1)}><ChevronRight size={22}/></button></div></div>
      {error && products.length>0 && <p role="status" className="re-notice">Showing saved catalogue data. Refresh to check current prices and availability.</p>}
      {featured.length ? <div className="re-product-rail" ref={track} tabIndex={0} aria-label="Featured products">{featured.map(p=><ProductCard product={p} key={p.id}/>)}</div> : <p role="status">{isLoading?'Loading products…':'No products currently available.'}</p>}
    </section>
    <section className="re-wholesale-banner"><div className="re-shell re-wholesale-grid"><div><p className="re-eyebrow">FOR BUSINESSES & FAMILIES</p><h2>Buy more.<br/>Plan smarter.</h2><p>Compare quantity tiers, calculate an estimated order value and add bulk quantities directly to your cart.</p><Link to="/wholesale" className="re-button re-light">Open wholesale planner <ArrowRight size={18}/></Link></div><div className="re-tier-stack">{[[10,6],[50,12],[100,20]].map(([quantity,discount])=><div key={quantity}><span>{quantity}+ units</span><strong>{discount}%</strong><small>configured tier discount</small></div>)}<p>Per-product quantity tiers. Confirm pricing and availability before ordering.</p></div></div></section>
    {deals.length>0 && <section className="re-shell re-section"><div className="re-section-head"><div><p className="re-eyebrow">PRICE DROPS</p><h2>Current catalogue offers.</h2></div><Link className="re-text-link" to="/categories">Browse catalogue <ArrowRight size={16}/></Link></div><div className="re-product-grid">{deals.map(p=><ProductCard key={p.id} product={p}/>)}</div></section>}
    {recent.length>0 && <section className="re-shell re-section"><div className="re-section-head"><div><p className="re-eyebrow">CONTINUE SHOPPING</p><h2>Recently viewed.</h2></div></div><div className="re-product-grid">{recent.map(p=><ProductCard key={p.id} product={p}/>)}</div></section>}
    <section className="re-shell re-section re-end"><div><p className="re-eyebrow">LET'S TALK</p><h2>Need help with an order?</h2><p>Contact the store about bulk purchases, delivery and product enquiries.</p></div><div className="re-actions"><Link className="re-button re-primary" to="/contact">Contact the store <ArrowRight size={18}/></Link><Link className="re-button re-outline" to="/track-order">Track order</Link></div></section>
  </div>;
}
