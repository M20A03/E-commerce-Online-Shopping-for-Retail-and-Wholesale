import { useMemo, useState, useRef } from 'react';
import { useState as useFlagshipDeckState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Search, Package, ShoppingBag, Store, MapPin, ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import useProducts from '../hooks/useProducts';
import SEO from '../components/SEO';
import { optimizeImageUrl, handleImageError } from '../utils/imageOptimizer';
import './Homepage.css';
import './Storefront.css';

const images = { oil: '/images/showcase_cooking_oils.jpg', tea: '/images/showcase_assam_tea.jpg', cleaning: '/images/showcase_household_cleaning.jpg' };
function categoryImage(category, products) {
  const name = category.id.toLowerCase();
  if (name.includes('oil')) return images.oil;
  if (name.includes('tea')) return images.tea;
  if (/detergent|clean|dish/.test(name)) return images.cleaning;
  const item = products.find(p => p.category === category.id && (p.image || p.images));
  return item ? optimizeImageUrl(item.image || item.images, 600) : '/hero_banner.webp';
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
          <img src="/hero_banner.webp" alt="Roshan Enterprises collection and storefront" fetchPriority="high" loading="eager" decoding="async" onError={e=>handleImageError(e,'/hero_banner.png')}/>
          <div className="re-hero-caption"><span>THE ROSHAN COLLECTION</span><span>Retail · Wholesale</span></div>
        </div>
      </div>
    </section>
    <div className="re-service-band"><div className="re-shell re-service-grid"><span><ShoppingBag size={20}/> Everyday retail</span><span><Package size={20}/> Quantity-based pricing</span><Link to="/track-order"><Store size={20}/> Track your order <ArrowRight size={14}/></Link></div></div>
    <section className="re-shell re-section" aria-labelledby="collection-title">
      <div className="re-section-head"><div><p className="re-eyebrow">THE CATALOGUE</p><h2 id="collection-title">Shop by collection.</h2></div><Link className="re-text-link" to="/categories">All products <ArrowRight size={16}/></Link></div>
      {isLoading ? <p role="status">Loading collections…</p> : categories.length ? <div className="re-collection-grid">{categories.map((cat,i)=><Link className="re-collection" key={cat.id} to={'/categories?cat='+encodeURIComponent(cat.id)}><div className="re-collection-media"><img src={categoryImage(cat,products)} alt="" loading="lazy" decoding="async" onError={e=>handleImageError(e,'/hero_banner.webp')}/></div><div className="re-collection-label"><div><small>{String(i+1).padStart(2,'0')} / COLLECTION</small><h3>{cat.name}</h3><span>{products.filter(p=>p.category===cat.id).length} products</span></div><ArrowRight size={23}/></div></Link>)}</div> : <p role="status">{error ? 'Catalogue unavailable. Please try again later.' : 'New collections will appear here as products become available.'}</p>}
    </section>
    <section className="re-shell re-section" aria-labelledby="featured-title"><div className="re-section-head"><div><p className="re-eyebrow">DISCOVER</p><h2 id="featured-title">Explore the essentials.</h2></div><div className="re-track-controls"><button type="button" aria-label="Previous products" onClick={()=>scrollProducts(-1)}><ChevronLeft size={22}/></button><button type="button" aria-label="Next products" onClick={()=>scrollProducts(1)}><ChevronRight size={22}/></button></div></div>
      {error && products.length>0 && <p role="status" className="re-notice">Showing saved catalogue data. Refresh to check current prices and availability.</p>}
      {featured.length ? <div className="re-product-rail" ref={track} tabIndex={0} aria-label="Featured products">{featured.map(p=><ProductCard product={p} key={p.id}/>)}</div> : <p role="status">{isLoading?'Loading products…':'No products currently available.'}</p>}
    </section>
    <section className="re-wholesale-banner"><div className="re-shell re-wholesale-grid"><div><p className="re-eyebrow">FOR BUSINESSES & FAMILIES</p><h2>Buy more.<br/>Plan smarter.</h2><p>Compare quantity tiers, calculate an estimated order value and add bulk quantities directly to your cart.</p><Link to="/wholesale" className="re-button re-light">Open wholesale planner <ArrowRight size={18}/></Link></div><div className="re-tier-stack">{[[10,6],[50,12],[100,20]].map(([quantity,discount])=><div key={quantity}><span>{quantity}+ units</span><strong>{discount}%</strong><small>configured tier discount</small></div>)}<p>Per-product quantity tiers. Confirm pricing and availability before ordering.</p></div></div></section>
    {deals.length>0 && <section className="re-shell re-section"><div className="re-section-head"><div><p className="re-eyebrow">PRICE DROPS</p><h2>Current catalogue offers.</h2></div><Link className="re-text-link" to="/categories">Browse catalogue <ArrowRight size={16}/></Link></div><div className="re-product-grid">{deals.map(p=><ProductCard key={p.id} product={p}/>)}</div></section>}
    {recent.length>0 && <section className="re-shell re-section"><div className="re-section-head"><div><p className="re-eyebrow">CONTINUE SHOPPING</p><h2>Recently viewed.</h2></div></div><div className="re-product-grid">{recent.map(p=><ProductCard key={p.id} product={p}/>)}</div></section>}
    <FlagshipSpatialDeck/>
    <section className="re-shell re-section re-end"><div><p className="re-eyebrow">LET'S TALK</p><h2>Need help with an order?</h2><p>Contact the store about bulk purchases, delivery and product enquiries.</p></div><div className="re-actions"><Link className="re-button re-primary" to="/contact">Contact the store <ArrowRight size={18}/></Link><Link className="re-button re-outline" to="/track-order">Track order</Link></div></section>
  </div>;
}
// User-controlled spatial carousel; no global wheel/touch interception or animation loop.
function FlagshipSpatialDeck() {
  const items = [["Cooking oils","/images/showcase_cooking_oils.jpg","/categories?cat=oil"],["Assam & Darjeeling teas","/images/showcase_assam_tea.jpg","/categories?cat=tea"],["Household supplies","/images/showcase_household_cleaning.jpg","/categories?cat=detergent"]];
  const [active, setActive] = useFlagshipDeckState(0);
  const move = (delta) => setActive(i => (i + delta + items.length) % items.length);
  return <section className="flagship-deck" aria-label="Browse the collections">
    <style>{".flagship-deck{--deck-bg:#14261e;--deck-fg:#f5f2e9;--deck-accent:#d9c393;position:relative;isolation:isolate;background:var(--deck-bg);color:var(--deck-fg);padding:clamp(38px,7vw,94px) max(18px,5vw);overflow:hidden;text-align:center}.flagship-deck__eyebrow{color:var(--deck-accent);font-size:.72rem;letter-spacing:.18em;font-weight:700;text-transform:uppercase}.flagship-deck h2{font-size:clamp(2rem,5vw,4.4rem);font-weight:650;line-height:1.05;letter-spacing:-.045em;margin:.6rem auto 1.8rem;max-width:17ch;color:inherit}.flagship-deck__scene{position:relative;width:min(100%,900px);height:clamp(200px,39vw,390px);margin:0 auto;perspective:1100px;isolation:isolate}.flagship-deck__card{position:absolute;inset:0;margin:auto;width:min(64%,480px);height:80%;transform-style:preserve-3d;transition:transform 650ms cubic-bezier(.2,.75,.22,1),opacity 400ms;pointer-events:none;border-radius:12px;box-shadow:0 18px 55px #0004;background:var(--deck-bg);overflow:hidden;border:1px solid #8885}.flagship-deck__card img{width:100%;height:100%;object-fit:contain;display:block}.flagship-deck__controls{display:flex;align-items:center;justify-content:center;gap:clamp(14px,4vw,38px);margin-top:12px}.flagship-deck__controls button{border:1px solid currentColor;background:transparent;color:inherit;border-radius:50%;width:46px;height:46px;font-size:1.4rem;cursor:pointer;transition:background 180ms,color 180ms}.flagship-deck__controls button:hover{background:var(--deck-fg);color:var(--deck-bg)}.flagship-deck__controls button:focus-visible,.flagship-deck__link:focus-visible{outline:3px solid var(--deck-accent);outline-offset:5px}.flagship-deck__caption{display:grid;gap:4px;min-width:0;font-weight:650}.flagship-deck__caption small{color:var(--deck-accent);font-size:.75rem;letter-spacing:.12em}.flagship-deck__link{display:inline-block;color:inherit;text-decoration:underline;text-underline-offset:5px;margin-top:22px;font-size:.9rem}.flagship-deck__hint{font-size:.78rem;opacity:.8;margin-top:12px}.flagship-deck__scene:focus-visible{outline:2px solid var(--deck-accent)}@media(max-width:600px){.flagship-deck__card{width:76%;height:76%;border-radius:9px}.flagship-deck__scene{height:clamp(185px,55vw,320px)}}@media(prefers-reduced-motion:reduce){.flagship-deck__card,.flagship-deck__controls button{transition:none!important}.flagship-deck__card{transform:none!important}.flagship-deck__card[aria-hidden=true]{visibility:hidden}}"}</style>
    <p className="flagship-deck__eyebrow">THE COLLECTION</p><h2>Explore the essentials</h2>
    <div className="flagship-deck__scene" aria-hidden="true">
      {items.map(([title, src], i) => {
        let offset = (i - active + items.length) % items.length;
        if (offset > items.length / 2) offset -= items.length;
        const distance = Math.abs(offset);
        return <div key={title} className="flagship-deck__card" aria-hidden={distance !== 0} style={{transform: `translateX(${offset * 36}%) translateZ(${-distance * 120}px) rotateY(${-offset * 34}deg) rotateZ(${offset * 2}deg)`, opacity: distance > 2 ? 0 : distance === 0 ? 1 : .54, zIndex: 10 - distance}}><img src={src} alt="" loading="lazy" decoding="async" /></div>;
      })}
    </div>
    <div className="flagship-deck__controls"><button type="button" onClick={() => move(-1)} aria-label="Previous item">←</button><div className="flagship-deck__caption" aria-live="polite"><small>{String(active + 1).padStart(2,"0")} / {String(items.length).padStart(2,"0")}</small><span>{items[active][0]}</span></div><button type="button" onClick={() => move(1)} aria-label="Next item">→</button></div>
    <Link className="flagship-deck__link" to={items[active][2]}>Explore collection ↗</Link>
  </section>;
}

