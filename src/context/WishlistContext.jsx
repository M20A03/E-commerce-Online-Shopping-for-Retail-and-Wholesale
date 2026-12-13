// IMPROVEMENT: Memoized WishlistContext with useCallback/useMemo and toast feedback
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { useToast } from './ToastContext';
import { normalizeCatalogue } from '../utils/normalizeCatalogue';

const WishlistContext = createContext();

export const useWishlist = () => useContext(WishlistContext);

export const WishlistProvider = ({ children }) => {
  const [wishlistItems, setWishlistItems] = useState(() => {
    try {
      const savedWishlist = localStorage.getItem('roshan_wishlist');
      const parsed = savedWishlist ? JSON.parse(savedWishlist) : [];
      return normalizeCatalogue(parsed);
    } catch {
      return [];
    }
  });

  const { addToast } = useToast();

  useEffect(() => {
    try {
      localStorage.setItem('roshan_wishlist', JSON.stringify(wishlistItems));
    } catch (error) {
      console.error('Failed to save wishlist:', error);
    }
  }, [wishlistItems]);

  const addToWishlist = useCallback((product) => {
    if (!product?.id || wishlistItems.some(item=>item.id===product.id)) return;
    setWishlistItems(prev=>prev.some(item=>item.id===product.id)?prev:[...prev,product]);
    addToast?.(`${product.name || 'Product'} added to wishlist!`, 'success');
  }, [addToast,wishlistItems]);

  const removeFromWishlist = useCallback((productId) => {
    if (!wishlistItems.some(item=>item.id===productId)) return;
    setWishlistItems(prev=>prev.filter(item=>item.id!==productId));
    addToast?.('Item removed from wishlist.', 'info');
  }, [addToast,wishlistItems]);

  const toggleWishlist = useCallback((product) => {
    if (wishlistItems.some((item) => item.id === product.id)) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product);
    }
  }, [wishlistItems, removeFromWishlist, addToWishlist]);

  const isInWishlist = useCallback((productId) => {
    return wishlistItems.some((item) => item.id === productId);
  }, [wishlistItems]);

  const value = useMemo(() => ({
    wishlistItems,
    addToWishlist,
    removeFromWishlist,
    toggleWishlist,
    isInWishlist
  }), [wishlistItems, addToWishlist, removeFromWishlist, toggleWishlist, isInWishlist]);

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
};
