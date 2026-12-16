import React, { useEffect, useState } from 'react';
import api from '../../api/client';
import LoadingPetal from '../../components/LoadingPetal';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatPrice } from '../../utils/formatters';

const AdminCustomers = () => {
  const { showToast } = useToast();
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const { data } = await api.get('/admin/customers');
      setCustomers(data.customers || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const toggleStatus = async (id) => {
    try {
      await api.put(`/admin/customers/${id}/toggle`);
      showToast('Customer status updated');
      loadCustomers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Unable to update customer', 'error');
    }
  };

  if (loading) return <LoadingPetal />;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-3xl font-semibold text-espresso-900">Manage Customers</h2>
        <p className="text-xs text-espresso-600">View patron order history and account status.</p>
      </div>

      <div className="bg-cream-50 rounded-3xl border border-beige-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-beige-200 text-espresso-600">
              <th className="py-3.5 px-5">Customer</th>
              <th className="py-3.5 px-4">Joined</th>
              <th className="py-3.5 px-4">Orders</th>
              <th className="py-3.5 px-4">Total Spent</th>
              <th className="py-3.5 px-5 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-100">
            {customers.map((c) => (
              <tr key={c._id}>
                <td className="py-3.5 px-5">
                  <p className="font-semibold text-espresso-900">{c.name}</p>
                  <p className="text-[11px] text-espresso-600">{c.email}</p>
                </td>
                <td className="py-3.5 px-4 text-espresso-600">{formatDate(c.createdAt)}</td>
                <td className="py-3.5 px-4 font-semibold">{c.orderCount}</td>
                <td className="py-3.5 px-4 font-semibold text-espresso-900">{formatPrice(c.totalSpent)}</td>
                <td className="py-3.5 px-5 text-right">
                  <button
                    onClick={() => toggleStatus(c._id)}
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold border ${
                      c.isActive
                        ? 'bg-sage-50 text-sage-700 border-sage-300'
                        : 'bg-rose-50 text-rose-700 border-rose-200'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Disabled'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminCustomers;
