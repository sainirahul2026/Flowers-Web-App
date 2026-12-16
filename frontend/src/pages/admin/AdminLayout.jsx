import React, { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Flower2,
  FolderTree,
  PackageCheck,
  Users,
  Tag,
  MessageSquareHeart,
  Image,
  Sparkles,
  Boxes,
  ArrowLeft,
  Menu,
  X,
  LogOut,
} from 'lucide-react';
import Logo from '../../components/Logo';
import { useAuth } from '../../context/AuthContext';

const ADMIN_NAV = [
  { label: 'Overview & Analytics', to: '/admin', icon: LayoutDashboard, end: true },
  { label: 'Products & Uploads', to: '/admin/products', icon: Flower2 },
  { label: 'Inventory Control', to: '/admin/inventory', icon: Boxes },
  { label: 'Categories', to: '/admin/categories', icon: FolderTree },
  { label: 'Orders', to: '/admin/orders', icon: PackageCheck },
  { label: 'Customers', to: '/admin/customers', icon: Users },
  { label: 'Coupons', to: '/admin/coupons', icon: Tag },
  { label: 'Reviews', to: '/admin/reviews', icon: MessageSquareHeart },
  { label: 'Homepage Banners', to: '/admin/banners', icon: Image },
  { label: 'Custom Floral Orders', to: '/admin/custom-orders', icon: Sparkles },
];

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navContent = (
    <div className="flex flex-col h-full justify-between p-5 bg-espresso-900 text-cream-100">
      <div>
        <div className="flex items-center justify-between pb-5 border-b border-cream-100/10">
          <Logo light size="sm" />
          <button onClick={() => setSidebarOpen(false)} className="lg:hidden p-1.5 text-cream-100/70">
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-[10px] uppercase tracking-[0.22em] text-blush-300 mt-5 mb-2 px-3">
          Atelier Management
        </p>

        <nav className="space-y-1">
          {ADMIN_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-rosegold-500 text-cream-50 shadow-sm'
                      : 'text-cream-100/75 hover:bg-cream-100/10 hover:text-cream-100'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>
      </div>

      <div className="pt-4 border-t border-cream-100/10 space-y-2">
        <div className="px-3 py-2">
          <p className="text-xs font-semibold truncate">{user?.name}</p>
          <p className="text-[11px] text-cream-100/60 truncate">{user?.email}</p>
        </div>
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-cream-100/80 hover:bg-cream-100/10"
        >
          <ArrowLeft className="w-4 h-4" /> Storefront View
        </Link>
        <button
          onClick={() => {
            logout();
            navigate('/login');
          }}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-blush-200 hover:bg-cream-100/10"
        >
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-cream-100 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">{navContent}</aside>

      {/* Mobile Sidebar */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-[120] bg-espresso-900/50 lg:hidden" onClick={() => setSidebarOpen(false)}>
          <div className="w-72 h-full" onClick={(e) => e.stopPropagation()}>
            {navContent}
          </div>
        </div>
      )}

      {/* Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 bg-cream-50/90 backdrop-blur-md border-b border-beige-200 px-4 sm:px-8 py-3.5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-beige-200 bg-cream-100"
              aria-label="Open admin menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-serif text-xl sm:text-2xl font-semibold text-espresso-900">
                Bloom &amp; Bliss Admin Atelier
              </h1>
            </div>
          </div>
          <Link
            to="/"
            className="text-xs font-semibold text-rosegold-600 hover:underline hidden sm:inline"
          >
            View Live Boutique &rarr;
          </Link>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
