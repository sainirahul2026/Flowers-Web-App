import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';

const CartDrawer = () => {
  const { cart, drawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();
  const navigate = useNavigate();

  const goToCheckout = () => {
    setDrawerOpen(false);
    navigate('/checkout');
  };

  return (
    <AnimatePresence>
      {drawerOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[120] bg-espresso-900/45 backdrop-blur-xs flex justify-end"
          onClick={() => setDrawerOpen(false)}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 280 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-cream-100 h-full flex flex-col shadow-2xl"
          >
            <div className="px-6 py-5 border-b border-beige-200 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-rosegold-600" />
                <h2 className="font-serif text-2xl font-semibold text-espresso-900">
                  Your Floral Bag ({cart.itemCount || 0})
                </h2>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-full hover:bg-beige-100"
                aria-label="Close bag"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {!cart.items?.length ? (
                <div className="text-center py-16">
                  <div className="w-16 h-16 rounded-full bg-blush-100 mx-auto flex items-center justify-center text-rosegold-500 mb-4">
                    <ShoppingBag className="w-7 h-7" />
                  </div>
                  <p className="font-serif text-2xl text-espresso-900">Your floral bag is empty</p>
                  <p className="text-sm text-espresso-600 mt-1 mb-6">
                    Explore fresh garden bouquets, varmalas, and bespoke arrangements.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-espresso-900 text-cream-100 text-sm font-medium"
                  >
                    Browse Collections
                  </Link>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div
                    key={item._id}
                    className="flex gap-4 p-3 rounded-2xl bg-cream-50 border border-beige-200/80"
                  >
                    <img
                      src={item.product?.images?.[0]?.url || '/images/bouquet-roses.jpg'}
                      alt={item.product?.name}
                      className="w-20 h-24 rounded-xl object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <Link
                            to={`/product/${item.product?.slug}`}
                            onClick={() => setDrawerOpen(false)}
                            className="font-serif text-base font-semibold text-espresso-900 leading-snug line-clamp-2 hover:text-rosegold-600"
                          >
                            {item.product?.name}
                          </Link>
                          <button
                            onClick={() => removeItem(item._id)}
                            className="text-espresso-600 hover:text-rose-600 p-1"
                            aria-label="Remove item"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        {item.customization?.wrappingStyle && (
                          <p className="text-[11px] text-sage-700 mt-0.5">
                            {item.customization.wrappingStyle} • {item.customization.ribbonColor}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center rounded-full border border-beige-200 bg-cream-100">
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity - 1)}
                            className="p-1.5 text-espresso-700 hover:text-espresso-900"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 text-xs font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item._id, item.quantity + 1)}
                            className="p-1.5 text-espresso-700 hover:text-espresso-900"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold text-espresso-900">
                          {formatPrice((item.product?.price || 0) * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.items?.length > 0 && (
              <div className="p-6 border-t border-beige-200 bg-cream-50 space-y-4">
                <div className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-espresso-600">
                    <span>Subtotal</span>
                    <span>{formatPrice(cart.subtotal)}</span>
                  </div>
                  {cart.discount > 0 && (
                    <div className="flex justify-between text-sage-700 font-medium">
                      <span>Discount ({cart.couponCode})</span>
                      <span>-{formatPrice(cart.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-espresso-600">
                    <span>Chilled Courier</span>
                    <span>{cart.deliveryFee === 0 ? 'Complimentary' : formatPrice(cart.deliveryFee)}</span>
                  </div>
                  <div className="flex justify-between text-base font-semibold text-espresso-900 pt-2 border-t border-beige-200">
                    <span>Estimated Total</span>
                    <span>{formatPrice(cart.totalAmount)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Link
                    to="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="py-3 text-center rounded-full border border-espresso-900 text-espresso-900 text-xs font-semibold uppercase tracking-wider hover:bg-beige-100 transition-colors"
                  >
                    View Cart
                  </Link>
                  <button
                    onClick={goToCheckout}
                    className="py-3 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
                  >
                    Checkout <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CartDrawer;
