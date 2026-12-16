import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api from '../api/client';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

const CartContext = createContext(null);

const GUEST_CART_KEY = 'bb_guest_cart';

const computeGuestSummary = (items = []) => {
  const subtotal = items.reduce((sum, i) => sum + (i.product?.price || 0) * i.quantity, 0);
  const deliveryFee = subtotal === 0 || subtotal >= 1999 ? 0 : 149;
  const tax = Math.round(subtotal * 0.05);
  return {
    items,
    couponCode: null,
    appliedCoupon: null,
    subtotal,
    discount: 0,
    deliveryFee,
    tax,
    totalAmount: subtotal + deliveryFee + tax,
    itemCount: items.reduce((sum, i) => sum + i.quantity, 0),
  };
};

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const { showToast } = useToast();
  const [cart, setCart] = useState(() => computeGuestSummary([]));
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const loadCart = useCallback(async () => {
    if (!isAuthenticated) {
      try {
        const guest = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
        setCart(computeGuestSummary(guest));
      } catch {
        setCart(computeGuestSummary([]));
      }
      return;
    }

    try {
      setSyncing(true);
      // Merge any guest cart items upon login
      const guestRaw = localStorage.getItem(GUEST_CART_KEY);
      if (guestRaw) {
        const guestItems = JSON.parse(guestRaw);
        if (Array.isArray(guestItems) && guestItems.length > 0) {
          for (const g of guestItems) {
            if (g.product?._id) {
              await api.post('/cart/add', {
                productId: g.product._id,
                quantity: g.quantity,
                customization: g.customization || {},
              });
            }
          }
        }
        localStorage.removeItem(GUEST_CART_KEY);
      }

      const { data } = await api.get('/cart');
      setCart(data.cart);
    } catch {
      // keep existing state
    } finally {
      setSyncing(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const addToCart = async (product, quantity = 1, customization = {}) => {
    if (!isAuthenticated) {
      const current = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
      const customKey = JSON.stringify(customization || {});
      const idx = current.findIndex(
        (i) => i.product._id === product._id && JSON.stringify(i.customization || {}) === customKey
      );
      if (idx > -1) {
        current[idx].quantity += quantity;
      } else {
        current.push({
          _id: `${product._id}-${Date.now()}`,
          product,
          quantity,
          customization,
        });
      }
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(current));
      setCart(computeGuestSummary(current));
      showToast(`${product.name} added to bag`);
      setDrawerOpen(true);
      return;
    }

    try {
      const { data } = await api.post('/cart/add', {
        productId: product._id,
        quantity,
        customization,
      });
      setCart(data.cart);
      showToast(data.message || 'Added to your floral bag');
      setDrawerOpen(true);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to add item', 'error');
    }
  };

  const updateQuantity = async (itemId, quantity) => {
    if (!isAuthenticated) {
      const current = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
      const updated =
        quantity <= 0
          ? current.filter((i) => i._id !== itemId)
          : current.map((i) => (i._id === itemId ? { ...i, quantity } : i));
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(updated));
      setCart(computeGuestSummary(updated));
      return;
    }

    try {
      const { data } = await api.put('/cart/update', { itemId, quantity });
      setCart(data.cart);
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to update quantity', 'error');
    }
  };

  const removeItem = async (itemId) => {
    if (!isAuthenticated) {
      const current = JSON.parse(localStorage.getItem(GUEST_CART_KEY) || '[]');
      const updated = current.filter((i) => i._id !== itemId);
      localStorage.setItem(GUEST_CART_KEY, JSON.stringify(updated));
      setCart(computeGuestSummary(updated));
      showToast('Removed from bag', 'info');
      return;
    }

    try {
      const { data } = await api.delete(`/cart/remove/${itemId}`);
      setCart(data.cart);
      showToast('Removed from bag', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to remove item', 'error');
    }
  };

  const applyCoupon = async (code) => {
    if (!isAuthenticated) {
      showToast('Please sign in to apply promotional codes', 'info');
      return false;
    }
    try {
      const { data } = await api.post('/cart/coupon', { code });
      setCart(data.cart);
      showToast(data.message);
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || 'Invalid coupon', 'error');
      return false;
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        syncing,
        drawerOpen,
        setDrawerOpen,
        loadCart,
        addToCart,
        updateQuantity,
        removeItem,
        applyCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
};
