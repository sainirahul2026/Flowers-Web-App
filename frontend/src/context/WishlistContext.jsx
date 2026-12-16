import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const WishlistContext = createContext(null);
const GUEST_WISHLIST_KEY = 'bb_guest_wishlist';

export const WishlistProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [items, setItems] = useState([]);

  const loadWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      try {
        setItems(JSON.parse(localStorage.getItem(GUEST_WISHLIST_KEY) || '[]'));
      } catch {
        setItems([]);
      }
      return;
    }
    try {
      const { data } = await api.get('/wishlist');
      setItems(data.products || []);
    } catch {
      // ignore
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadWishlist();
  }, [loadWishlist]);

  const isWishlisted = (productId) => items.some((p) => p._id === productId);

  const toggleWishlist = async (product) => {
    const exists = isWishlisted(product._id);

    if (!isAuthenticated) {
      const next = exists
        ? items.filter((p) => p._id !== product._id)
        : [...items, product];
      localStorage.setItem(GUEST_WISHLIST_KEY, JSON.stringify(next));
      setItems(next);
      showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist', exists ? 'info' : 'success');
      return;
    }

    try {
      if (exists) {
        const { data } = await api.delete(`/wishlist/remove/${product._id}`);
        setItems(data.products || []);
        showToast('Removed from wishlist', 'info');
      } else {
        const { data } = await api.post('/wishlist/add', { productId: product._id });
        setItems(data.products || []);
        showToast('Saved to wishlist');
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Wishlist error', 'error');
    }
  };

  return (
    <WishlistContext.Provider value={{ items, isWishlisted, toggleWishlist, loadWishlist }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used within WishlistProvider');
  return ctx;
};
