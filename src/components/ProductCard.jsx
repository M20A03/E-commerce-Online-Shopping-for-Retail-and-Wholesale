import React, { useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShoppingBag, Check, Heart, Star } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useReveal } from '../hooks/useReveal';
import { optimizeImageUrl, handleImageError } from '../utils/imageOptimizer';
import './ProductCard.css';

export function cleanProductName(name) {
  if (!name) return 'Product';
  return String(name)
    .replace(/_/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function ProductCard({ product, delay = 0, onQuickView }) {
  const { cart, addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const navigate = useNavigate();
  const revealRef = useReveal();
  const cardRef = useRef(null);


  const handleMouseMove = useCallback((e) => {
    if (!cardRef.current || window.matchMedia("(prefers-reduced-motion: reduce), (pointer: coarse)").matches) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    cardRef.current.style.setProperty("--mouse-x", `${x}%`);
    cardRef.current.style.setProperty("--mouse-y", `${y}%`);
  }, []);

  const isWishlisted = isInWishlist(product.id);
  const ratingVal = Number(product.rating);
  const rawReviews = Number(product.reviews) || 0;
  const hasRating = Number.isFinite(ratingVal) && ratingVal > 0 && ratingVal <= 5 && rawReviews > 0;
  const displayReviews = `${rawReviews} reviews`;

  const cartItem = cart?.find((item) => item.id === product.id);
  const quantityInCart = cartItem?.quantity || 0;

  const displayName = cleanProductName(product.name);
  const basePrice = Number(product.price);
  const validPrice = Number.isFinite(basePrice) && basePrice > 0;
  const listedOriginalPrice = Number(product.originalPrice);
  const originalPrice = Number.isFinite(listedOriginalPrice) && listedOriginalPrice > basePrice ? listedOriginalPrice : basePrice;
  const discountPercent = basePrice > 0 && originalPrice > basePrice ? Math.round((1 - basePrice / originalPrice) * 100) : 0;

  // Dynamic modern category badge
  const badgeLabel = product.badge || null;

  const handleCardClick = useCallback(() => {
    if (typeof onQuickView === 'function') {
      onQuickView(product);
    } else {
      navigate(`/products/${encodeURIComponent(product.id)}`);
    }
  }, [navigate, onQuickView, product]);

  const handleAddToCart = useCallback((e) => {
    e.stopPropagation();
    addToCart(product, 1);
  }, [addToCart, product]);

  const handleToggleWishlist = useCallback((e) => {
    e.stopPropagation();
    toggleWishlist(product);
  }, [toggleWishlist, product]);

  return (
    <div
      ref={(el) => {
        revealRef.current = el;
        cardRef.current = el;
      }}
      className="modern-product-card reveal"
      style={{
        transitionDelay: `${delay}s`,
        '--mouse-x': '50%',
        '--mouse-y': '50%'
      }}
      onMouseLeave={() => {
        cardRef.current?.style.setProperty("--mouse-x", "50%");
        cardRef.current?.style.setProperty("--mouse-y", "50%");
      }}
      onMouseMove={handleMouseMove}
      onClick={handleCardClick}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === 'Enter' || event.key === ' ') {
          event.preventDefault();
          handleCardClick();
        }
      }}
      role="link"
      tabIndex={0}
      aria-label={`View details for ${displayName}`}
    >
      {/* Visual Image & Badge Container */}
      <div className="modern-card-visual">
        {badgeLabel && <span className="modern-card-badge">
          {badgeLabel}
        </span>}

        <button
          type="button"
          className={`modern-card-wishlist ${isWishlisted ? 'is-wishlisted' : ''}`}
          onClick={handleToggleWishlist}
          aria-pressed={isWishlisted}
          aria-label={isWishlisted ? 'Remove from wishlist' : 'Save to wishlist'}
        >
          <Heart size={16} fill={isWishlisted ? 'currentColor' : 'none'} />
        </button>

        <div className="modern-img-frame">
          <img
            src={optimizeImageUrl(product.image || product.images, 420)}
            alt={displayName}
            loading="lazy"
            decoding="async"
            onError={(e) => handleImageError(e)}
          />
        </div>

        {discountPercent > 0 && (
          <span className="modern-discount-chip">
            SAVE {discountPercent}%
          </span>
        )}
      </div>

      {/* Product Content Details */}
      <div className="modern-card-body">
        <div className="modern-card-meta">
          <span className="modern-card-brand">{product.brand || 'Roshan Enterprises'}</span>
          {hasRating && <div className="modern-card-rating" title={`${ratingVal} out of 5 stars`}>
            <Star size={12} fill="#f59e0b" color="#f59e0b" />
            <span className="rating-num">{ratingVal.toFixed(1)}</span>
            <span className="rating-count">({displayReviews})</span>
          </div>}
        </div>

        <h3 className="modern-card-title" title={displayName}>
          {displayName}
        </h3>

        {/* Pricing Row */}
        <div className="modern-card-pricing-row">
          <div className="modern-price-group">
            <span className="modern-current-price">{validPrice ? `₹${basePrice.toLocaleString("en-IN")}` : "Price on request"}</span>
            {originalPrice > basePrice && (
              <span className="modern-mrp-price">₹{originalPrice.toLocaleString('en-IN')}</span>
            )}
          </div>

          {/* Action Button */}
          <button
            type="button"
            className={`modern-add-button ${quantityInCart > 0 ? 'is-added' : ''}`}
            onClick={handleAddToCart}
            disabled={!validPrice}
            aria-label={`Add ${displayName} to shopping cart`}
          >
            {quantityInCart > 0 ? (
              <>
                <Check size={14} /> In Cart ({quantityInCart})
              </>
            ) : (
              <>
                <ShoppingBag size={14} /> Add
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default React.memo(ProductCard);
