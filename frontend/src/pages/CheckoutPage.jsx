import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Clock, CreditCard, MapPin, ShieldCheck, Truck, Sparkles } from 'lucide-react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import { DELIVERY_SLOTS, formatPrice } from '../utils/formatters';

const CheckoutPage = () => {
  const { user } = useAuth();
  const { cart, loadCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const todayStr = new Date().toISOString().split('T')[0];
  const defaultAddress = user?.addresses?.find((a) => a.isDefault) || user?.addresses?.[0] || {};

  const [shippingAddress, setShippingAddress] = useState({
    recipientName: defaultAddress.recipientName || user?.name || '',
    phone: defaultAddress.phone || user?.phone || '',
    street: defaultAddress.street || '',
    city: defaultAddress.city || '',
    state: defaultAddress.state || '',
    postalCode: defaultAddress.postalCode || '',
    country: defaultAddress.country || 'India',
  });
  const [deliveryDate, setDeliveryDate] = useState(todayStr);
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState(DELIVERY_SLOTS[0]);
  const [giftMessage, setGiftMessage] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [razorpayConfigured, setRazorpayConfigured] = useState(false);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    api
      .get('/payments/config')
      .then(({ data }) => {
        setRazorpayConfigured(Boolean(data.razorpayConfigured));
      })
      .catch(() => {});
  }, []);

  const handleField = (field, val) => {
    setShippingAddress((prev) => ({ ...prev, [field]: val }));
  };

  const launchRazorpay = async (order) => {
    try {
      const { data } = await api.post('/payments/create-order', { orderId: order._id });

      if (!window.Razorpay) {
        showToast('Razorpay SDK failed to load. Please refresh or choose Cash on Delivery.', 'error');
        setPlacing(false);
        return;
      }

      const options = {
        key: data.keyId,
        amount: data.razorpayOrder.amount,
        currency: data.razorpayOrder.currency,
        name: 'Bloom & Bliss',
        description: `Floral Order ${order.orderNumber}`,
        order_id: data.razorpayOrder.id,
        prefill: {
          name: shippingAddress.recipientName,
          email: user?.email,
          contact: shippingAddress.phone,
        },
        theme: { color: '#B76E79' },
        handler: async (response) => {
          try {
            const verifyRes = await api.post('/payments/verify', {
              orderId: order._id,
              ...response,
            });
            showToast(verifyRes.data.message || 'Payment verified!');
            await loadCart();
            navigate(`/orders/${order._id}`);
          } catch (err) {
            showToast(err.response?.data?.message || 'Payment verification failed', 'error');
          } finally {
            setPlacing(false);
          }
        },
        modal: {
          ondismiss: () => {
            showToast('Payment window closed before completion.', 'info');
            setPlacing(false);
          },
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to initiate Razorpay payment', 'error');
      setPlacing(false);
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (!cart.items?.length) {
      showToast('Your floral bag is empty.', 'error');
      return;
    }

    try {
      setPlacing(true);
      const { data } = await api.post('/orders', {
        shippingAddress,
        deliveryDate,
        deliveryTimeSlot,
        giftMessage,
        paymentMethod,
      });

      const order = data.order;

      if (paymentMethod === 'razorpay') {
        await launchRazorpay(order);
        return;
      }

      await loadCart();
      showToast('Order confirmed! Our florists are preparing your blooms.');
      navigate(`/orders/${order._id}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to place order', 'error');
      setPlacing(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <div className="mb-8">
        <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-rosegold-600">
          White-Glove Dispatch
        </span>
        <h1 className="font-serif text-4xl font-semibold text-espresso-900 mt-1">
          Scheduled Delivery &amp; Checkout
        </h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-7 space-y-6">
          {/* Address */}
          <div className="bg-cream-50 rounded-3xl border border-beige-200 p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2.5 text-espresso-900">
              <MapPin className="w-5 h-5 text-rosegold-500" />
              <h2 className="font-serif text-2xl font-semibold">Recipient Delivery Address</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                type="text"
                required
                placeholder="Recipient Full Name *"
                value={shippingAddress.recipientName}
                onChange={(e) => handleField('recipientName', e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
              />
              <input
                type="tel"
                required
                placeholder="Recipient Phone Number *"
                value={shippingAddress.phone}
                onChange={(e) => handleField('phone', e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
              />
            </div>

            <input
              type="text"
              required
              placeholder="Street, Apartment / Villa, Landmark *"
              value={shippingAddress.street}
              onChange={(e) => handleField('street', e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <input
                type="text"
                required
                placeholder="City *"
                value={shippingAddress.city}
                onChange={(e) => handleField('city', e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
              />
              <input
                type="text"
                required
                placeholder="State *"
                value={shippingAddress.state}
                onChange={(e) => handleField('state', e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
              />
              <input
                type="text"
                required
                placeholder="Postal / PIN Code *"
                value={shippingAddress.postalCode}
                onChange={(e) => handleField('postalCode', e.target.value)}
                className="px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
              />
            </div>
          </div>

          {/* Delivery Date & Time Slot */}
          <div className="bg-cream-50 rounded-3xl border border-beige-200 p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2.5 text-espresso-900">
              <Calendar className="w-5 h-5 text-rosegold-500" />
              <h2 className="font-serif text-2xl font-semibold">Delivery Date &amp; Time Window</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-espresso-700 mb-1.5">
                  Delivery Date *
                </label>
                <input
                  type="date"
                  required
                  min={todayStr}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-espresso-700 mb-1.5">
                  Preferred Slot *
                </label>
                <div className="relative">
                  <Clock className="w-3.5 h-3.5 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <select
                    value={deliveryTimeSlot}
                    onChange={(e) => setDeliveryTimeSlot(e.target.value)}
                    className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
                  >
                    {DELIVERY_SLOTS.map((slot) => (
                      <option key={slot} value={slot}>
                        {slot}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-espresso-700 mb-1.5">
                Wax-Sealed Gift Card Message (Optional)
              </label>
              <textarea
                rows={2}
                value={giftMessage}
                onChange={(e) => setGiftMessage(e.target.value)}
                placeholder="Write a heartfelt note for the recipient..."
                className="w-full px-4 py-2.5 rounded-xl border border-beige-200 bg-cream-100 text-xs focus:outline-none focus:border-rosegold-500"
              />
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-cream-50 rounded-3xl border border-beige-200 p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2.5 text-espresso-900">
              <CreditCard className="w-5 h-5 text-rosegold-500" />
              <h2 className="font-serif text-2xl font-semibold">Payment Method</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  paymentMethod === 'cod'
                    ? 'border-rosegold-500 bg-blush-50 shadow-sm'
                    : 'border-beige-200 bg-cream-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-espresso-900">Cash / UPI on Delivery</span>
                  <Truck className="w-4 h-4 text-sage-700" />
                </div>
                <p className="text-xs text-espresso-600 mt-1">
                  Pay effortlessly upon white-glove doorstep arrival.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('razorpay')}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  paymentMethod === 'razorpay'
                    ? 'border-rosegold-500 bg-blush-50 shadow-sm'
                    : 'border-beige-200 bg-cream-100'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-espresso-900">Razorpay Online</span>
                  <ShieldCheck className="w-4 h-4 text-rosegold-600" />
                </div>
                <p className="text-xs text-espresso-600 mt-1">
                  {razorpayConfigured
                    ? 'Cards, UPI, NetBanking with signature verification.'
                    : 'Requires RAZORPAY_KEY_ID & SECRET in backend/.env.'}
                </p>
              </button>
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <div className="bg-cream-50 rounded-3xl border border-beige-200 p-6 sm:p-7 space-y-5 sticky top-28">
            <h2 className="font-serif text-2xl font-semibold text-espresso-900">Your Atelier Order</h2>

            <div className="divide-y divide-beige-100 max-h-72 overflow-y-auto pr-1">
              {cart.items?.map((item) => (
                <div key={item._id} className="py-3 flex items-center gap-3">
                  <img
                    src={item.product?.images?.[0]?.url || '/images/bouquet-roses.jpg'}
                    alt={item.product?.name}
                    className="w-14 h-16 rounded-xl object-cover shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-base font-semibold text-espresso-900 truncate">
                      {item.product?.name}
                    </p>
                    <p className="text-xs text-espresso-600">Qty: {item.quantity}</p>
                  </div>
                  <span className="text-sm font-semibold text-espresso-900">
                    {formatPrice((item.product?.price || 0) * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-sm pt-3 border-t border-beige-200">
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
              <div className="flex justify-between text-espresso-600">
                <span>Tax (5% GST)</span>
                <span>{formatPrice(cart.tax)}</span>
              </div>
              <div className="flex justify-between text-xl font-semibold text-espresso-900 pt-3 border-t border-beige-200">
                <span>Total Payable</span>
                <span>{formatPrice(cart.totalAmount)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={placing || !cart.items?.length}
              className="w-full py-3.5 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 text-xs font-semibold uppercase tracking-widest flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              <Sparkles className="w-4 h-4" />
              {placing ? 'Confirming Order...' : paymentMethod === 'razorpay' ? 'Pay with Razorpay' : 'Confirm Floral Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default CheckoutPage;
