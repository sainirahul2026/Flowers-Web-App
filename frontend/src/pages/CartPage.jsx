import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Plus, Minus, Tag, ArrowRight, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { formatPrice } from '../utils/formatters';

const CartPage = () => {
  const { cart, updateQuantity, removeItem, applyCoupon } = useCart();
  const [couponInput, setCouponInput] = useState('');
  const navigate = useNavigate();

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const ok = await applyCoupon(couponInput.trim());
    if (ok) setCouponInput('');
  };

  if (!cart.items?.length) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <div className="w-16 h-16 rounded-full bg-blush-100 mx-auto flex items-center justify-center text-rosegold-600 mb-5">
          <ShoppingBag className="w-7 h-7" />
        </div>
        <h1 className="font-serif text-4xl font-semibold text-espresso-900">Your Floral Bag Is Empty</h1>
        <p className="text-sm text-espresso-600 mt-2 mb-8">
          Discover morning-fresh garden bouquets, roses, and handcrafted wedding garlands.
        </p>
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-wider transition-colors"
        >
          Explore Collections <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <h1 className="font-serif text-4xl font-semibold text-espresso-900 mb-8">Shopping Bag</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item._id}
              className="flex flex-col sm:flex-row gap-4 sm:items-center p-4 sm:p-5 rounded-2xl bg-cream-50 border border-beige-200"
            >
              <img
                src={item.product?.images?.[0]?.url || '/images/bouquet-roses.jpg'}
                alt={item.product?.name}
                className="w-24 h-28 rounded-xl object-cover shrink-0"
              />

              <div className="flex-1 min-w-0">
                <Link
                  to={`/product/${item.product?.slug}`}
                  className="font-serif text-xl font-semibold text-espresso-900 hover:text-rosegold-600"
                >
                  {item.product?.name}
                </Link>
                <p className="text-xs text-espresso-600 mt-0.5">{item.product?.category?.name}</p>
                {item.customization?.wrappingStyle && (
                  <p className="text-xs text-sage-700 mt-1">
                    Presentation: {item.customization.wrappingStyle}
                    {item.customization.messageCard ? ` • Note: "${item.customization.messageCard}"` : ''}
                  </p>
                )}
                <p className="text-sm font-semibold text-rosegold-600 mt-2">
                  {formatPrice(item.product?.price)} each
                </p>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="inline-flex items-center rounded-full border border-beige-300 bg-cream-100">
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity - 1)}
                    className="p-2 text-espresso-700 hover:text-espresso-900"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-xs font-semibold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item._id, item.quantity + 1)}
                    className="p-2 text-espresso-700 hover:text-espresso-900"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <span className="text-base font-semibold text-espresso-900 min-w-[80px] text-right">
                  {formatPrice((item.product?.price || 0) * item.quantity)}
                </span>

                <button
                  onClick={() => removeItem(item._id)}
                  className="p-2 text-espresso-600 hover:text-rose-600"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary */}
        <div className="lg:col-span-4">
          <div className="bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-5 sticky top-28">
            <h2 className="font-serif text-2xl font-semibold text-espresso-900">Order Summary</h2>

            <form onSubmit={handleApplyCoupon} className="flex gap-2">
              <div className="relative flex-1">
                <Tag className="w-3.5 h-3.5 text-espresso-600 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Promo code (e.g. BLOOM15)"
                  className="w-full pl-8 pr-3 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs uppercase focus:outline-none focus:border-rosegold-500"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-espresso-900 text-cream-100 text-xs font-semibold hover:bg-rosegold-600"
              >
                Apply
              </button>
            </form>

            {cart.couponCode && (
              <div className="flex items-center justify-between text-xs px-3 py-2 rounded-xl bg-sage-50 border border-sage-300 text-sage-700">
                <span>Applied: <strong>{cart.couponCode}</strong></span>
                <button onClick={() => applyCoupon('')} className="underline">Remove</button>
              </div>
            )}

            <div className="space-y-2 text-sm pt-2 border-t border-beige-200">
              <div className="flex justify-between text-espresso-600">
                <span>Subtotal</span>
                <span>{formatPrice(cart.subtotal)}</span>
              </div>
              {cart.discount > 0 && (
                <div className="flex justify-between text-sage-700 font-medium">
                  <span>Privilege Discount</span>
                  <span>-{formatPrice(cart.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-espresso-600">
                <span>Chilled Courier</span>
                <span>{cart.deliveryFee === 0 ? 'Complimentary' : formatPrice(cart.deliveryFee)}</span>
              </div>
              <div className="flex justify-between text-espresso-600">
                <span>GST (5%)</span>
                <span>{formatPrice(cart.tax)}</span>
              </div>
              <div className="flex justify-between text-lg font-semibold text-espresso-900 pt-3 border-t border-beige-200">
                <span>Total</span>
                <span>{formatPrice(cart.totalAmount)}</span>
              </div>
            </div>

            <button
              onClick={() => navigate('/checkout')}
              className="w-full py-3.5 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors"
            >
              Proceed to Checkout <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
