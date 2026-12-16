import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Package, CheckCircle2, Clock, Truck, Flower2, XCircle } from 'lucide-react';
import api from '../api/client';
import LoadingPetal from '../components/LoadingPetal';
import { useToast } from '../context/ToastContext';
import { ORDER_STATUS_META, formatDate, formatPrice } from '../utils/formatters';

const TRACKING_STEPS = [
  { key: 'pending', label: 'Order Received', icon: Clock },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { key: 'crafting', label: 'Crafting in Atelier', icon: Flower2 },
  { key: 'out_for_delivery', label: 'Out for Delivery', icon: Truck },
  { key: 'delivered', label: 'Delivered', icon: Package },
];

export const OrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/orders/my-orders')
      .then(({ data }) => setOrders(data.orders || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingPetal label="Loading your order history..." />;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <h1 className="font-serif text-4xl font-semibold text-espresso-900 mb-8">My Orders &amp; Tracking</h1>

      {orders.length === 0 ? (
        <div className="bg-cream-50 rounded-3xl border border-beige-200 p-14 text-center">
          <Package className="w-10 h-10 text-rosegold-500 mx-auto mb-3" />
          <h2 className="font-serif text-3xl text-espresso-900">No Orders Yet</h2>
          <p className="text-sm text-espresso-600 mt-1 mb-6">
            Your upcoming bouquets and celebration orders will appear here.
          </p>
          <Link
            to="/shop"
            className="inline-block px-7 py-3 rounded-full bg-espresso-900 text-cream-100 text-xs font-semibold uppercase tracking-wider"
          >
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const meta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.pending;
            return (
              <Link
                key={order._id}
                to={`/orders/${order._id}`}
                className="block bg-cream-50 rounded-2xl border border-beige-200 p-5 hover:shadow-luxury transition-all"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-beige-100">
                  <div>
                    <span className="text-xs font-semibold text-rosegold-600">{order.orderNumber}</span>
                    <p className="text-xs text-espresso-600 mt-0.5">
                      Placed {formatDate(order.createdAt)} • Delivery {formatDate(order.deliveryDate)}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${meta.color}`}>
                      {meta.label}
                    </span>
                    <span className="text-base font-semibold text-espresso-900">
                      {formatPrice(order.totalAmount)}
                    </span>
                  </div>
                </div>

                <div className="pt-4 flex items-center gap-3 overflow-x-auto">
                  {order.items.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2.5 bg-cream-100 px-3 py-2 rounded-xl shrink-0">
                      <img
                        src={item.image || '/images/bouquet-roses.jpg'}
                        alt={item.name}
                        className="w-10 h-10 rounded-lg object-cover"
                      />
                      <div>
                        <p className="text-xs font-semibold text-espresso-900">{item.name}</p>
                        <p className="text-[11px] text-espresso-600">Qty {item.quantity}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export const OrderDetailPage = () => {
  const { id } = useParams();
  const { showToast } = useToast();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);

  const loadOrder = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/orders/${id}`);
      setOrder(data.order);
    } catch {
      setOrder(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrder();
  }, [id]);

  const handleCancel = async () => {
    try {
      setCancelling(true);
      const { data } = await api.put(`/orders/${id}/cancel`, {
        reason: 'Requested by customer via order portal',
      });
      setOrder(data.order);
      showToast('Order cancelled.', 'info');
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to cancel order', 'error');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) return <LoadingPetal label="Fetching order details..." />;
  if (!order) return <div className="p-16 text-center font-serif text-3xl">Order not found</div>;

  const currentIdx = TRACKING_STEPS.findIndex((s) => s.key === order.orderStatus);
  const canCancel = ['pending', 'confirmed', 'crafting'].includes(order.orderStatus);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Link to="/orders" className="text-xs text-rosegold-600 hover:underline">
            &larr; Back to All Orders
          </Link>
          <h1 className="font-serif text-4xl font-semibold text-espresso-900 mt-1">
            Order {order.orderNumber}
          </h1>
          <p className="text-xs text-espresso-600 mt-1">
            Scheduled for {formatDate(order.deliveryDate)} • {order.deliveryTimeSlot}
          </p>
        </div>

        {canCancel && (
          <button
            onClick={handleCancel}
            disabled={cancelling}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-rose-300 text-rose-700 hover:bg-rose-50 text-xs font-semibold"
          >
            <XCircle className="w-4 h-4" />
            {cancelling ? 'Cancelling...' : 'Cancel Order'}
          </button>
        )}
      </div>

      {/* Live Tracking Stepper */}
      {order.orderStatus !== 'cancelled' ? (
        <div className="bg-cream-50 rounded-3xl border border-beige-200 p-6">
          <h2 className="font-serif text-2xl font-semibold text-espresso-900 mb-5">Atelier Order Tracking</h2>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-4">
            {TRACKING_STEPS.map((step, idx) => {
              const Icon = step.icon;
              const completed = idx <= currentIdx;
              return (
                <div key={step.key} className="flex flex-col items-center text-center gap-2">
                  <div
                    className={`w-11 h-11 rounded-full flex items-center justify-center border ${
                      completed
                        ? 'bg-espresso-900 text-cream-100 border-espresso-900'
                        : 'bg-cream-100 text-espresso-600 border-beige-300'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <span className={`text-xs font-medium ${completed ? 'text-espresso-900' : 'text-espresso-600'}`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-5 rounded-2xl bg-rose-50 border border-rose-200 text-sm text-rose-800">
          This order was cancelled ({order.cancellationReason || 'Customer request'}).
        </div>
      )}

      {/* Details Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-2 text-xs">
          <h3 className="font-serif text-xl font-semibold text-espresso-900 mb-2">Delivery Details</h3>
          <p className="font-semibold text-espresso-900">{order.shippingAddress?.recipientName}</p>
          <p className="text-espresso-600">{order.shippingAddress?.street}</p>
          <p className="text-espresso-600">
            {order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.postalCode}
          </p>
          <p className="text-espresso-600">Phone: {order.shippingAddress?.phone}</p>
          {order.giftMessage && (
            <p className="pt-2 text-rosegold-600 italic">Gift Note: &ldquo;{order.giftMessage}&rdquo;</p>
          )}
        </div>

        <div className="bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-2 text-xs">
          <h3 className="font-serif text-xl font-semibold text-espresso-900 mb-2">Payment Breakdown</h3>
          <div className="flex justify-between">
            <span className="text-espresso-600">Payment Method</span>
            <span className="font-semibold uppercase">{order.paymentMethod}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-espresso-600">Payment Status</span>
            <span className="font-semibold uppercase">{order.paymentStatus}</span>
          </div>
          <div className="flex justify-between pt-2 border-t border-beige-100">
            <span className="text-espresso-600">Subtotal</span>
            <span>{formatPrice(order.subtotal)}</span>
          </div>
          {order.discount > 0 && (
            <div className="flex justify-between text-sage-700">
              <span>Discount</span>
              <span>-{formatPrice(order.discount)}</span>
            </div>
          )}
          <div className="flex justify-between text-espresso-600">
            <span>Delivery &amp; Tax</span>
            <span>{formatPrice((order.deliveryFee || 0) + (order.tax || 0))}</span>
          </div>
          <div className="flex justify-between text-base font-semibold text-espresso-900 pt-2 border-t border-beige-200">
            <span>Total</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      {/* Items */}
      <div className="bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-3">
        <h3 className="font-serif text-2xl font-semibold text-espresso-900 mb-2">Floral Items</h3>
        {order.items.map((item, idx) => (
          <div key={idx} className="flex items-center gap-4 py-2 border-b last:border-b-0 border-beige-100">
            <img
              src={item.image || '/images/bouquet-roses.jpg'}
              alt={item.name}
              className="w-16 h-16 rounded-xl object-cover"
            />
            <div className="flex-1">
              <p className="font-serif text-lg font-semibold text-espresso-900">{item.name}</p>
              <p className="text-xs text-espresso-600">
                {formatPrice(item.price)} × {item.quantity}
              </p>
            </div>
            <span className="font-semibold text-espresso-900">{formatPrice(item.price * item.quantity)}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
