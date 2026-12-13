import { useRef as useFlagshipStoryRef, useEffect as useFlagshipStoryEffect } from "react";
import { useState as useFlagshipDeckState } from "react";
import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import ProductCard from '../components/ProductCard';
import useProducts from '../hooks/useProducts';
import SEO from '../components/SEO';
import { optimizeImageUrl, handleImageError, FALLBACK_PRODUCT_IMAGE } from '../utils/imageOptimizer';
import './Homepage.css';

const slides = [
  {
    title: 'Pure Mustard & Refined Oils',
    text: '100% Agmark certified kachi ghani mustard oil and double-refined cooking oils for authentic, wholesome cooking.',
    metric: 'Guaranteed Purity & Agmark Quality',
    image: '/images/showcase_cooking_oils.jpg',
    fallback: '/products/o1.jpg',
  },
  {
    title: 'Authentic Assam & Darjeeling Teas',
    text: 'Handpicked fresh estate tea leaves with deep aroma and robust liquor, sourced directly from premier tea gardens.',
    metric: 'Fresh Batch Estate Guarantee',
    image: '/images/showcase_assam_tea.jpg',
    fallback: '/products/t1.jpg',
  },
  {
    title: 'Household & Cleaning Supplies',
    text: 'High-efficiency laundry detergents, dishwashing bars, and hygiene supplies available with bulk wholesale pricing.',
    metric: 'Direct Mill Wholesale Savings',
    image: '/images/showcase_household_cleaning.jpg',
    fallback: '/products/d2.jpg',
  },
];

const flow = [
  {
    step: '01',
    name: 'Browse Catalog',
    desc: 'Explore our vast collection of retail & wholesale household essentials.',
  },
  {
    step: '02',
    name: 'Choose Quantity',
    desc: 'Select individual consumer packs or cost-effective bulk wholesale packages.',
  },
  {
    step: '03',
    name: 'Fast Checkout',
    desc: 'Pay securely online via UPI QR code, Cards, or Cash on Delivery.',
  },
  {
    step: '04',
    name: 'Doorstep Delivery',
    desc: 'Receive reliable, prompt doorstep delivery anywhere across Dhanbad.',
  },
];

function useScrollProgress() {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const update = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      if (total <= 0) {
        setProgress(0);
        return;
      }
      const value = Math.min(Math.max((window.scrollY / total) * 100, 0), 100);
      setProgress(value);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return progress;
}

export default function Home() {
  const { products } = useProducts();
  const [active, setActive] = useState(0);
  const [isShowcasePaused, setIsShowcasePaused] = useState(false);
  const [productCarouselStart, setProductCarouselStart] = useState(0);
  const [ripples, setRipples] = useState([]);
  const heroRef = useRef(null);
  const heroRafRef = useRef(null);
  const rippleTimeoutsRef = useRef([]);

  const [recentlyViewedIds] = useState(() => {
    const parsed = JSON.parse(window.localStorage.getItem('lumi-recently-viewed') || '[]');
    return Array.isArray(parsed) ? parsed : [];
  });

  const progress = useScrollProgress();
  const currentSlide = useMemo(() => slides[active], [active]);
  const weeklyDiscountProducts = useMemo(() => products.filter((product) => product.originalPrice || product.discount).slice(0, 4), [products]);
  const carouselProducts = useMemo(() => products.slice(0, 10), [products]);
  const visibleCarouselProducts = useMemo(
    () => carouselProducts.slice(productCarouselStart, productCarouselStart + 4),
    [carouselProducts, productCarouselStart]
  );
  const recentlyViewedProducts = useMemo(
    () => recentlyViewedIds.map((id) => products.find((item) => item.id === id)).filter(Boolean).slice(0, 4),
    [recentlyViewedIds, products]
  );

  useEffect(() => {
    if (isShowcasePaused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => window.clearInterval(timer);
  }, [isShowcasePaused]);

  const maxCarouselStart = Math.max(0, carouselProducts.length - 4);
  const nextCarousel = () => {
    setProductCarouselStart((prev) => (prev >= maxCarouselStart ? 0 : prev + 1));
  };
  const prevCarousel = () => {
    setProductCarouselStart((prev) => (prev <= 0 ? maxCarouselStart : prev - 1));
  };

  const onShowcaseTabKeyDown = (event, index) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      setActive((index + 1) % slides.length);
      return;
    }
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setActive((index - 1 + slides.length) % slides.length);
      return;
    }
    if (event.key === 'Home') {
      event.preventDefault();
      setActive(0);
      return;
    }
    if (event.key === 'End') {
      event.preventDefault();
      setActive(slides.length - 1);
    }
  };

  const setHeroTilt = (x, y) => {
    const el = heroRef.current;
    if (!el) return;
    const hue = Math.round(22 + (x / 100) * 195);
    el.style.setProperty('--mx', String(x));
    el.style.setProperty('--my', String(y));
    el.style.setProperty('--mh', String(hue));
  };

  const handleHeroMove = (event) => {
    if (!window.matchMedia('(hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)').matches) return;
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;

    if (heroRafRef.current) window.cancelAnimationFrame(heroRafRef.current);
    heroRafRef.current = window.requestAnimationFrame(() => setHeroTilt(x, y));
  };

  const handleHeroLeave = () => {
    if (heroRafRef.current) window.cancelAnimationFrame(heroRafRef.current);
    setHeroTilt(50, 50);
  };

  const handleHeroClick = (event) => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || event.target.closest?.('a,button,input')) return;
    const el = heroRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width) * 100;
    const y = ((event.clientY - rect.top) / rect.height) * 100;
    const hue = Math.round(22 + (x / 100) * 195);
    const alpha = (0.48 + ((100 - y) / 100) * 0.26).toFixed(2);
    const burst = [0, 120, 240];

    burst.forEach((delay, index) => {
      const id = Date.now() + Math.random() + index;
      const scale = 1 + index * 0.26;

      setRipples((prev) => [...prev, { id, x, y, delay, scale, hue, alpha }]);

      const timeoutId = window.setTimeout(() => {
        setRipples((prev) => prev.filter((item) => item.id !== id));
      }, 1220 + delay);

      rippleTimeoutsRef.current.push(timeoutId);
    });
  };

  useEffect(() => {
    const timeoutIds = rippleTimeoutsRef.current;
    return () => {
      if (heroRafRef.current) window.cancelAnimationFrame(heroRafRef.current);
      timeoutIds.forEach((timeoutId) => window.clearTimeout(timeoutId));
    };
  }, []);

  return (
    <div className="dh-home-v2" style={{ '--scroll-depth': progress }}>
      <SEO
        title="Roshan Enterprises | Online Shopping Dhanbad | Retail & Wholesale"
        description="Buy cooking oils, Assam tea, laundry detergent, and daily household essentials online in Dhanbad at wholesale rates with fast doorstep delivery."
        canonicalPath="/"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'GroceryStore',
          name: 'Roshan Enterprises',
          image: 'https://e-commerce-roshan-enterprises-dhn.web.app/logo.webp',
          url: 'https://e-commerce-roshan-enterprises-dhn.web.app/',
          telephone: '+917004634675',
          priceRange: '₹₹',
          address: {
            '@type': 'PostalAddress',
            streetAddress: 'RCVG+6G, Satyam Nagar',
            addressLocality: 'Dhanbad',
            addressRegion: 'Jharkhand',
            postalCode: '826010',
            addressCountry: 'IN'
          },
          openingHoursSpecification: {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
            opens: '09:00',
            closes: '20:00'
          }
        }}
      />
      <div className="dh-scroll-meter" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>

      <section
        ref={heroRef}
        className="dhv2-hero"
        onMouseMove={handleHeroMove}
        onMouseLeave={handleHeroLeave}
        onClick={handleHeroClick}
      >
        <div className="dhv2-hero-bg" />
        <div className="dhv2-ambient" aria-hidden="true">
          <span className="dhv2-cursor-field" />

          {ripples.map((ripple) => (
            <span
              key={ripple.id}
              className="dhv2-ripple"
              style={{
                '--rx': `${ripple.x}%`,
                '--ry': `${ripple.y}%`,
                '--rdelay': `${ripple.delay}ms`,
                '--rscale': ripple.scale,
                '--rh': ripple.hue,
                '--ra': ripple.alpha,
              }}
            />
          ))}

          <span className="dhv2-orb dhv2-orb-a" />
          <span className="dhv2-orb dhv2-orb-b" />
          <span className="dhv2-orb dhv2-orb-c" />

          <span className="dhv2-ring dhv2-ring-a" />
          <span className="dhv2-ring dhv2-ring-b" />
        </div>
        <div className="dhv2-container dhv2-hero-grid">
          <div className="dhv2-copy reveal-left">
            <p className="dhv2-kicker">Roshan Enterprises • Dhanbad, Jharkhand</p>
            <h1>Everyday essentials. Better buying.</h1>
            <p>
              Shop authentic cooking oils, premium Assam tea, dishwashing supplies, and household laundry essentials at unbeatable wholesale prices.
            </p>
            <div className="dhv2-actions">
              <Link to="/categories" className="dhv2-btn dhv2-btn-primary">Explore Products</Link>
              <Link to="/track-order" className="dhv2-btn dhv2-btn-outline">Track Your Order</Link>
            </div>
            <div className="dhv2-pills">
              <span>Direct Wholesale Rates</span>
              <span>100% Quality Guaranteed</span>
              <span>Fast Local Delivery</span>
            </div>
          </div>

          <aside className="dhv2-signal reveal-right">
            <div className="dhv2-hero-banner-container">
              <img
                src="/hero_banner.webp"
                alt="Roshan Enterprises Storefront Dhanbad"
                className="dhv2-hero-banner-img"
                loading="eager"
                onError={(e) => handleImageError(e, '/hero_banner.png')}
              />
              <div className="dhv2-hero-banner-overlay">
                <span className="dhv2-hero-status-pill">
                  <span className="dhv2-live-indicator" /> Live in Dhanbad
                </span>
              </div>
            </div>
            <div className="dhv2-signal-grid">
              <article>
                <strong>15,000+</strong>
                <small>Orders Fulfilled</small>
              </article>
              <article>
                <strong>100%</strong>
                <small>Authentic Quality</small>
              </article>
              <article>
                <strong>Same-Day</strong>
                <small>Local Dispatch</small>
              </article>
            </div>
            <p className="dhv2-signal-note">Satyam Nagar, Dhanbad, Jharkhand 826010</p>
          </aside>
        </div>
      </section>

      <section className="dhv2-strip" aria-label="Feature strip">
        <div className="dhv2-strip-track">
          <span>Pure Mustard Oils</span>
          <span>Refined Sunflower Oil</span>
          <span>Assam Fresh Tea</span>
          <span>Laundry Detergents</span>
          <span>Wholesale Grocery Savings</span>
          <span>Fast Dhanbad Delivery</span>
          <span>Pure Mustard Oils</span>
          <span>Refined Sunflower Oil</span>
          <span>Assam Fresh Tea</span>
          <span>Laundry Detergents</span>
          <span>Wholesale Grocery Savings</span>
          <span>Fast Dhanbad Delivery</span>
        </div>
      </section>

      <section className="dhv2-container dhv2-feature-grid reveal">
        <article className="dhv2-feature dhv2-feature-a">
          <h3>Purity & Freshness Guaranteed</h3>
          <p>Sourced straight from certified mills and top brands for maximum safety and nutrition.</p>
        </article>
        <article className="dhv2-feature dhv2-feature-b">
          <h3>Unbeatable Wholesale Savings</h3>
          <p>Special bulk rates for local shops, catering, and smart family monthly shopping.</p>
        </article>
        <article className="dhv2-feature dhv2-feature-c">
          <h3>Prompt Doorstep Delivery</h3>
          <p>Efficient handling and swift local delivery straight to your house or store.</p>
        </article>
      </section>

      <section
        className="dhv2-container dhv2-carousel reveal-scale"
        role="region"
        aria-roledescription="carousel"
        aria-label="Roshan Enterprises Featured Showcase"
        onMouseEnter={() => setIsShowcasePaused(true)}
        onMouseLeave={() => setIsShowcasePaused(false)}
        onFocusCapture={() => setIsShowcasePaused(true)}
        onBlurCapture={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) {
            setIsShowcasePaused(false);
          }
        }}
      >
        <div className="dhv2-carousel-head">
          <p className="dhv2-kicker">Featured Categories</p>
          <h2>Top Quality Everyday Essentials</h2>
          <button
            type="button"
            className="dhv2-carousel-toggle"
            onClick={() => setIsShowcasePaused((prev) => !prev)}
            aria-pressed={isShowcasePaused}
          >
            {isShowcasePaused ? 'Resume Rotation' : 'Pause Rotation'}
          </button>
        </div>

        <div
          className="dhv2-carousel-card"
          id={`showcase-panel-${active}`}
          role="group"
          aria-roledescription="slide"
          aria-label={`${active + 1} of ${slides.length}`}
          aria-live={isShowcasePaused ? 'polite' : 'off'}
        >
          <img
            src={optimizeImageUrl(currentSlide.image, 800)}
            alt={currentSlide.title}
            loading="eager"
            decoding="async"
            onError={(e) => handleImageError(e, currentSlide.fallback)}
          />
          <div className="dhv2-carousel-copy">
            <h3>{currentSlide.title}</h3>
            <p>{currentSlide.text}</p>
            <div className="dhv2-badge">{currentSlide.metric}</div>
            <div className="dhv2-dots" role="tablist" aria-label="Showcase slides">
              {slides.map((slide, index) => (
                <button
                  key={slide.title}
                  type="button"
                  role="tab"
                  id={`showcase-tab-${index}`}
                  aria-selected={active === index}
                  aria-controls={`showcase-panel-${index}`}
                  tabIndex={active === index ? 0 : -1}
                  className={`dhv2-dot ${active === index ? 'active' : ''}`}
                  aria-label={`Go to ${slide.title}`}
                  onClick={() => setActive(index)}
                  onKeyDown={(event) => onShowcaseTabKeyDown(event, index)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="dhv2-container dhv2-weekly-deals reveal">
        <div className="dhv2-section-head-row">
          <div>
            <p className="dhv2-kicker">Special Offers</p>
            <h2>Weekly Grocery Deals</h2>
          </div>
          <Link to="/categories" className="dhv2-btn dhv2-btn-outline">View All Products</Link>
        </div>
        <div className="products-full-grid dhv2-weekly-grid">
          {weeklyDiscountProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} delay={index * 0.06} />
          ))}
        </div>
      </section>

      <section className="dhv2-container dhv2-product-carousel reveal-scale">
        <div className="dhv2-section-head-row">
          <div>
            <p className="dhv2-kicker">Popular Choice</p>
            <h2>Trending Store Essentials</h2>
          </div>
          <div className="dhv2-carousel-controls">
            <button type="button" onClick={prevCarousel} aria-label="Previous products">←</button>
            <button type="button" onClick={nextCarousel} aria-label="Next products">→</button>
          </div>
        </div>

        <div className="products-full-grid dhv2-product-track">
          {visibleCarouselProducts.map((product, idx) => (
            <ProductCard key={product.id} product={product} delay={idx * 0.05} />
          ))}
        </div>
      </section>

      <section className="dhv2-journey reveal">
        <div className="dhv2-container">
          <p className="dhv2-kicker">How It Works</p>
          <h2>Simple & Seamless Ordering Process</h2>
          <div className="dhv2-journey-grid">
            {flow.map((item) => (
              <article key={item.step} className="dhv2-journey-card">
                <span>{item.step}</span>
                <h3>{item.name}</h3>
                <p>{item.desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {recentlyViewedProducts.length > 0 && (
        <section className="dhv2-container dhv2-product-carousel reveal-glow">
          <div className="dhv2-section-head-row">
            <div>
              <p className="dhv2-kicker">Continue Shopping</p>
              <h2>Recently Viewed</h2>
            </div>
            <Link to="/categories" className="dhv2-btn dhv2-btn-outline">Browse Catalog</Link>
          </div>
          <div className="dhv2-product-track">
            {recentlyViewedProducts.map((product) => (
              <Link key={product.id} to={`/categories?cat=${product.category || 'all'}`} className="dhv2-product-slide">
                <img
                  src={optimizeImageUrl(product.image || product.images, 320)}
                  alt={product.name}
                  loading="lazy"
                  decoding="async"
                  onError={(e) => handleImageError(e, '/products/t1.jpg')}
                />
                <div>
                  <h4>{product.name}</h4>
                  <p>{product.brand || 'Roshan Enterprises'}</p>
                  <strong>₹{product.price.toFixed(2)}</strong>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <FlagshipScrollStory />
      <FlagshipSpatialDeck />
      <section className="dhv2-container dhv2-final reveal">
        <div className="dhv2-final-card">
          <h2>Ready to Order Premium Groceries & Household Essentials?</h2>
          <p>
            Experience pure quality, unbeatable wholesale savings, and direct doorstep delivery from Dhanbad’s most trusted store.
          </p>
          <div className="dhv2-actions">
            <Link to="/categories" className="dhv2-btn dhv2-btn-primary">Shop Now</Link>
            <Link to="/contact" className="dhv2-btn dhv2-btn-outline">Contact Store</Link>
          </div>
        </div>
      </section>
    </div>
  );
}

// User-controlled spatial carousel; no global wheel/touch interception or animation loop.
function FlagshipSpatialDeck() {
  const items = [["Cooking oils","/images/showcase_cooking_oils.jpg","/categories"],["Assam & Darjeeling teas","/images/showcase_assam_tea.jpg","/categories"],["Household supplies","/images/showcase_household_cleaning.jpg","/categories"]];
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
    <a className="flagship-deck__link" href={items[active][2]}>Explore more ↗</a>
  </section>;
}

// Scroll-driven visual story. Native page scroll, bounded scene, static mobile/reduced-motion gallery.
function FlagshipScrollStory() {
  const root = useFlagshipStoryRef(null);
  const stage = useFlagshipStoryRef(null);
  useFlagshipStoryEffect(() => {
    const section = root.current, el = stage.current;
    if (!section || !el) return;
    const query = window.matchMedia('(min-width:900px) and (prefers-reduced-motion:no-preference)');
    const panels = Array.from(el.querySelectorAll('.flagship-story__panel'));
    let frame = 0, visible = true;
    const render = () => {
      frame = 0;
      if (!query.matches || !visible) return;
      const rect = el.getBoundingClientRect();
      const distance = Math.max(1, rect.height - window.innerHeight * .76);
      const p = Math.max(0, Math.min(1, (window.innerHeight * .12 - rect.top) / distance));
      section.style.setProperty('--story-progress', String(p));
      panels.forEach((panel, i) => {
        const locations = [[0,0],[-43,-36],[43,-24],[-34,43],[42,38]];
        const [x,y] = locations[i % locations.length];
        const travel = 1 + p * (i === 0 ? .45 : 1.5);
        const scale = i === 0 ? 1 + p * 1.15 : .68 + p * .65;
        panel.style.setProperty('--panel-motion', `translate(${x * travel}%,${y * travel}%) scale(${scale})`);
        panel.style.zIndex = i === 0 ? '10' : String(i + 1);
      });
    };
    const schedule = () => { if (!frame && visible && query.matches) frame = window.requestAnimationFrame(render); };
    const configure = () => { section.dataset.motion = query.matches ? 'on' : 'off'; schedule(); };
    const observer = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(entries => { visible = entries.some(entry => entry.isIntersecting); if (visible) schedule(); }, {rootMargin:'100px'}) : null;
    observer?.observe(el);
    configure(); query.addEventListener('change', configure);
    window.addEventListener('scroll', schedule, {passive:true}); window.addEventListener('resize', schedule);
    return () => { observer?.disconnect(); query.removeEventListener('change', configure); window.removeEventListener('scroll', schedule); window.removeEventListener('resize', schedule); if(frame) window.cancelAnimationFrame(frame); };
  }, []);
  return <section ref={root} className="flagship-story" aria-label="Everyday essentials, in focus.">
    <style>{".flagship-story{position:relative;isolation:isolate;background:#f3f0e8;color:#192a20;padding:clamp(40px,7vw,92px) 18px;text-align:center;--story-progress:0}.flagship-story h2{font-size:clamp(2rem,5vw,4rem);font-weight:650;letter-spacing:-.045em;line-height:1.08;margin:10px auto 28px;max-width:18ch;color:inherit}.flagship-story>p{font-size:.72rem;letter-spacing:.18em;text-transform:uppercase;opacity:.8}.flagship-story__stage{max-width:1050px;margin:auto;position:relative;min-width:0}.flagship-story__scene{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(180px,100%),1fr));gap:12px;align-items:center}.flagship-story__panel{min-width:0;position:relative;aspect-ratio:4/3;margin:0;overflow:hidden;background:#8881;border:1px solid #8884;border-radius:8px}.flagship-story__panel img{height:100%;width:100%;object-fit:contain;display:block}.flagship-story__panel figcaption{position:absolute;inset:auto 0 0;padding:9px 12px;background:#121915dd;color:#fff;font-size:.75rem;text-align:left}.flagship-story__meter{height:2px;width:min(180px,50%);background:#8885;margin:28px auto 0;overflow:hidden}.flagship-story__meter:after{content:\"\";height:100%;display:block;background:currentColor;transform:scaleX(var(--story-progress));transform-origin:left}.flagship-story__skip{display:inline-block;margin:16px auto 0;color:inherit;text-decoration:underline;text-underline-offset:4px;font-size:.85rem}.flagship-story__skip:focus-visible{outline:2px solid currentColor;outline-offset:4px}.flagship-story__anchor{scroll-margin-top:90px}@media(min-width:900px) and (prefers-reduced-motion:no-preference){.flagship-story[data-motion=on] .flagship-story__stage{height:180vh;height:180svh}.flagship-story[data-motion=on] .flagship-story__scene{position:sticky;top:12vh;height:76vh;height:76svh;display:block;overflow:hidden;perspective:1100px;isolation:isolate}.flagship-story[data-motion=on] .flagship-story__panel{position:absolute;left:50%;top:50%;width:clamp(170px,29vw,410px);aspect-ratio:4/3;transform:translate(-50%,-50%) var(--panel-motion);transition:none;box-shadow:0 18px 60px #0003}.flagship-story[data-motion=on] .flagship-story__meter{position:sticky;bottom:16px}}@media(prefers-reduced-motion:reduce){.flagship-story__meter,.flagship-story__skip{display:none}}"}</style><p>THE PRODUCT STORY</p><h2>Everyday essentials, in focus.</h2>
    <a className="flagship-story__skip" href="#flagship-story-end">Skip visual showcase ↓</a>
    <div className="flagship-story__stage" ref={stage}><div className="flagship-story__scene">
      {[["Cooking oils","/images/showcase_cooking_oils.jpg"],["Tea","/images/showcase_assam_tea.jpg"],["Household supplies","/images/showcase_household_cleaning.jpg"]].map(([label,src]) => <figure key={src} className="flagship-story__panel"><img src={src} alt={label} loading="lazy" decoding="async"/><figcaption>{label}</figcaption></figure>)}
    </div><div className="flagship-story__meter" aria-hidden="true"/></div><div className="flagship-story__anchor" id="flagship-story-end" tabIndex={-1}/>
  </section>;
}
