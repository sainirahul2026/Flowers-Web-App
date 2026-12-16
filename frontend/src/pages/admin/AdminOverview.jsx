import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IndianRupee, Package, Users, Flower2, AlertTriangle, Sparkles } from 'lucide-react';
import api from '../../api/client';
import LoadingPetal from '../../components/LoadingPetal';
import { ORDER_STATUS_META, formatDate, formatPrice } from '../../utils/formatters';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

const AdminOverview = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/overview')
      .then(({ data }) => setOverview(data.overview))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingPetal label="Calculating atelier analytics..." />;
  if (!overview) return null;

  const stats = [
    {
      label: 'Total Revenue',
      value: formatPrice(overview.totalRevenue),
      sub: `Avg order ${formatPrice(overview.avgOrderValue)}`,
      icon: IndianRupee,
      tint: 'bg-blush-100 text-rosegold-600',
    },
    {
      label: 'Total Orders',
      value: overview.totalOrders,
      sub: `${overview.pendingCustomOrders} pending custom quotes`,
      icon: Package,
      tint: 'bg-sage-100 text-sage-700',
    },
    {
      label: 'Total Customers',
      value: overview.totalCustomers,
      sub: 'Registered patrons',
      icon: Users,
      tint: 'bg-beige-100 text-espresso-900',
    },
    {
      label: 'Total Products',
      value: overview.totalProducts,
      sub: `${overview.totalCategories} floral categories`,
      icon: Flower2,
      tint: 'bg-blush-50 text-rosegold-500',
    },
  ];

  const maxRev = Math.max(...(overview.monthlyRevenue?.map((m) => m.revenue) || [1]), 1);

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5">
        {stats.map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="bg-cream-50 rounded-2xl border border-beige-200 p-5 flex items-start justify-between shadow-sm"
            >
              <div>
                <p className="text-xs font-medium text-espresso-600">{s.label}</p>
                <p className="font-serif text-3xl font-semibold text-espresso-900 mt-1">{s.value}</p>
                <p className="text-[11px] text-espresso-600 mt-1">{s.sub}</p>
              </div>
              <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${s.tint}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Revenue Analytics & Order Status Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-espresso-900">Revenue Analytics</h2>
              <p className="text-xs text-espresso-600">Monthly revenue performance (non-cancelled orders)</p>
            </div>
            <Sparkles className="w-5 h-5 text-rosegold-500" />
          </div>

          {overview.monthlyRevenue?.length ? (
            <div className="flex items-end gap-4 h-52 pt-4">
              {overview.monthlyRevenue.map((item, idx) => {
                const heightPct = Math.max(14, Math.round((item.revenue / maxRev) * 100));
                const monthLabel = MONTH_NAMES[(item._id.month || 1) - 1];
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[11px] font-semibold text-espresso-900">
                      {formatPrice(item.revenue)}
                    </span>
                    <div
                      style={{ height: `${heightPct}%` }}
                      className="w-full max-w-[54px] rounded-t-xl bg-gradient-to-t from-rosegold-500 to-blush-300 transition-all"
                    />
                    <span className="text-xs text-espresso-600">
                      {monthLabel} {item._id.year}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="text-xs text-espresso-600 py-10 text-center">No revenue records yet.</p>
          )}
        </div>

        <div className="lg:col-span-5 bg-cream-50 rounded-3xl border border-beige-200 p-6 space-y-4">
          <h2 className="font-serif text-2xl font-semibold text-espresso-900">Orders by Stage</h2>
          <div className="space-y-2.5">
            {(overview.statusBreakdown || []).map((st) => {
              const meta = ORDER_STATUS_META[st._id] || ORDER_STATUS_META.pending;
              return (
                <div
                  key={st._id}
                  className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-cream-100 border border-beige-100"
                >
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${meta.color}`}>
                    {meta.label}
                  </span>
                  <span className="text-sm font-semibold text-espresso-900">{st.count}</span>
                </div>
              );
            })}
          </div>

          {overview.lowStockProducts?.length > 0 && (
            <div className="pt-3 border-t border-beige-200">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-800 mb-2">
                <AlertTriangle className="w-4 h-4" /> Low Stock Alerts
              </div>
              <div className="space-y-1.5">
                {overview.lowStockProducts.map((p) => (
                  <div key={p._id} className="flex justify-between text-xs text-espresso-700">
                    <span className="truncate pr-2">{p.name}</span>
                    <span className="font-semibold text-rose-700 shrink-0">{p.stock} left</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders Table */}
      <div className="bg-cream-50 rounded-3xl border border-beige-200 p-6 overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-serif text-2xl font-semibold text-espresso-900">Recent Orders</h2>
          <Link to="/admin/orders" className="text-xs font-semibold text-rosegold-600 hover:underline">
            Manage All Orders &rarr;
          </Link>
        </div>

        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-beige-200 text-espresso-600">
              <th className="py-2.5 pr-4">Order #</th>
              <th className="py-2.5 pr-4">Customer</th>
              <th className="py-2.5 pr-4">Delivery Date</th>
              <th className="py-2.5 pr-4">Status</th>
              <th className="py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-beige-100">
            {(overview.recentOrders || []).map((ord) => {
              const meta = ORDER_STATUS_META[ord.orderStatus] || ORDER_STATUS_META.pending;
              return (
                <tr key={ord._id}>
                  <td className="py-3 pr-4 font-semibold text-espresso-900">{ord.orderNumber}</td>
                  <td className="py-3 pr-4 text-espresso-700">{ord.user?.name || 'Patron'}</td>
                  <td className="py-3 pr-4 text-espresso-600">{formatDate(ord.deliveryDate)}</td>
                  <td className="py-3 pr-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${meta.color}`}>
                      {meta.label}
                    </span>
                  </td>
                  <td className="py-3 text-right font-semibold text-espresso-900">
                    {formatPrice(ord.totalAmount)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminOverview;
