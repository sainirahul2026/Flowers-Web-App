import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import LoadingPetal from '../../components/LoadingPetal';
import { useToast } from '../../context/ToastContext';
import { ORDER_STATUS_META, formatDate, formatPrice } from '../../utils/formatters';

const STATUSES = ['pending', 'confirmed', 'crafting', 'out_for_delivery', 'delivered', 'cancelled'];

const AdminOrders = () => {
  const { showToast } = useToast();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  const loadOrders = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/orders', { params: { status: filterStatus } });
      setOrders(data.orders || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, [filterStatus]);

  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      await api.put(`/orders/${orderId}/status`, { orderStatus });
      showToast(`Order moved to ${orderStatus}`);
      loadOrders();
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed', 'error');
    }
  };

  if (loading) return <LoadingPetal />;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-serif text-3xl font-semibold text-espresso-900">Manage Orders</h2>
          <p className="text-xs text-espresso-600">Track delivery schedules and update floral crafting stages.</p>
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-4 py-2 rounded-full border border-beige-200 bg-cream-50 text-xs font-medium"
        >
          <option value="all">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {ORDER_STATUS_META[s]?.label || s}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-cream-50 rounded-3xl border border-beige-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-beige-200 text-espresso-600">
              <th className="py-3.5 px-5">Order #</th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Delivery Slot</th>
              <th className="py-3.5 px-4">Total</th>
              <th className="py-3.5 px-4">Payment</th>
              <th className="py-3.5 px-5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-100">
            {orders.map((ord) => (
              <tr key={ord._id}>
                <td className="py-3.5 px-5 font-semibold text-espresso-900">{ord.orderNumber}</td>
                <td className="py-3.5 px-4">
                  <p className="font-medium text-espresso-900">{ord.user?.name}</p>
                  <p className="text-[11px] text-espresso-600">{ord.shippingAddress?.city}</p>
                </td>
                <td className="py-3.5 px-4 text-espresso-700">
                  <p>{formatDate(ord.deliveryDate)}</p>
                  <p className="text-[11px] text-espresso-600">{ord.deliveryTimeSlot}</p>
                </td>
                <td className="py-3.5 px-4 font-semibold text-espresso-900">{formatPrice(ord.totalAmount)}</td>
                <td className="py-3.5 px-4 uppercase text-[11px]">
                  {ord.paymentMethod} ({ord.paymentStatus})
                </td>
                <td className="py-3.5 px-5">
                  <select
                    value={ord.orderStatus}
                    onChange={(e) => handleStatusChange(ord._id, e.target.value)}
                    className="px-3 py-1.5 rounded-full border border-beige-300 bg-cream-100 text-xs font-medium"
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {ORDER_STATUS_META[s]?.label || s}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOrders;
