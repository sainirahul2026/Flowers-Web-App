import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  Menu,
  X,
  LayoutDashboard,
  LogOut,
  Package,
  Sparkles,
} from 'lucide-react';
import Logo from './Logo';
import AnnouncementBar from './AnnouncementBar';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import api from '../api/client';
import { formatPrice } from '../utils/formatters';

const NAV_LINKS = [
  { label: 'Shop All', to: '/shop' },
  { label: 'Bouquets', to: '/shop?category=flower-bouquets' },
  { label: 'Wedding Varmala', to: '/shop?category=wedding-varmala' },
  { label: 'Bridal Jewellery', to: '/shop?category=wedding-flower-jewellery' },
  { label: 'Festival Decor', to: '/shop?category=festival-decorations' },
  { label: 'Customize', to: '/customize' },
];

const Header = () => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const { items: wishlistItems } = useWishlist();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [searchOpen, setSearchOpen] = useState(false);
  const searchRef = useRef(null);
  const accountRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchOpen(false);
      if (accountRef.current && !accountRef.current.contains(e.target)) setAccountOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const { data } = await api.get('/products', {
          params: { search: searchQuery.trim(), limit: 5 },
        });
        setSearchResults(data.products || []);
        setSearchOpen(true);
      } catch {
        setSearchResults([]);
      }
    }, 260);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearchOpen(false);
    setMobileOpen(false);
    navigate(`/shop?search=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <header className="sticky top-0 z-50 bg-cream-100/92 backdrop-blur-md border-b border-beige-200/80">
      <AnnouncementBar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="h-18 py-3 flex items-center justify-between gap-4">
          {/* Mobile menu button + Logo */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-full text-espresso-900 hover:bg-beige-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Logo />
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center gap-6">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                className="text-sm font-medium text-espresso-700 hover:text-rosegold-600 transition-colors whitespace-nowrap"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Search & Action Icons */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live Search Bar (Desktop/Tablet) */}
            <div ref={searchRef} className="relative hidden md:block w-56 xl:w-64">
              <form onSubmit={handleSearchSubmit}>
                <Search className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => searchResults.length > 0 && setSearchOpen(true)}
                  placeholder="Search roses, varmala..."
                  className="w-full pl-9 pr-4 py-2 text-xs rounded-full bg-beige-100/80 border border-beige-200 focus:outline-none focus:border-rosegold-400 focus:bg-cream-50 transition-all"
                />
              </form>

              <AnimatePresence>
                {searchOpen && searchResults.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 6 }}
                    className="absolute right-0 mt-2 w-80 rounded-2xl bg-cream-50 border border-beige-200 shadow-luxury overflow-hidden z-50"
                  >
                    <div className="p-2 divide-y divide-beige-100">
                      {searchResults.map((p) => (
                        <Link
                          key={p._id}
                          to={`/product/${p.slug}`}
                          onClick={() => setSearchOpen(false)}
                          className="flex items-center gap-3 p-2 rounded-xl hover:bg-blush-50/70 transition-colors"
                        >
                          <img
                            src={p.images?.[0]?.url || '/images/bouquet-roses.jpg'}
                            alt={p.name}
                            className="w-11 h-11 rounded-lg object-cover shrink-0"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-espresso-900 truncate">{p.name}</p>
                            <p className="text-[11px] text-rosegold-600 font-medium">{formatPrice(p.price)}</p>
                          </div>
                        </Link>
                      ))}
                    </div>
                    <button
                      onClick={handleSearchSubmit}
                      className="w-full py-2.5 text-xs font-medium text-center bg-beige-100/70 text-espresso-900 hover:bg-blush-100 transition-colors"
                    >
                      View all results for &ldquo;{searchQuery}&rdquo;
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Wishlist */}
            <Link
              to="/wishlist"
              className="relative p-2 rounded-full text-espresso-900 hover:bg-blush-100/70 transition-colors"
              aria-label="Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistItems.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rosegold-500 text-cream-50 text-[10px] font-semibold flex items-center justify-center">
                  {wishlistItems.length}
                </span>
              )}
            </Link>

            {/* Account */}
            <div ref={accountRef} className="relative">
              <button
                onClick={() => (isAuthenticated ? setAccountOpen((v) => !v) : navigate('/login'))}
                className="flex items-center gap-1.5 p-2 sm:px-3 sm:py-1.5 rounded-full text-espresso-900 hover:bg-blush-100/70 transition-colors"
                aria-label="Account"
              >
                <User className="w-5 h-5" />
                <span className="hidden sm:inline text-xs font-medium max-w-[90px] truncate">
                  {isAuthenticated ? user?.name?.split(' ')[0] : 'Sign In'}
                </span>
              </button>

              <AnimatePresence>
                {accountOpen && isAuthenticated && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    className="absolute right-0 mt-2 w-56 rounded-2xl bg-cream-50 border border-beige-200 shadow-luxury p-2 z-50"
                  >
                    <div className="px-3 py-2 border-b border-beige-100 mb-1">
                      <p className="text-xs font-semibold text-espresso-900 truncate">{user?.name}</p>
                      <p className="text-[11px] text-espresso-600 truncate">{user?.email}</p>
                    </div>
                    {isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setAccountOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-semibold text-rosegold-600 hover:bg-blush-50"
                      >
                        <LayoutDashboard className="w-4 h-4" /> Admin Atelier
                      </Link>
                    )}
                    <Link
                      to="/account"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-espresso-900 hover:bg-beige-100"
                    >
                      <User className="w-4 h-4" /> My Profile
                    </Link>
                    <Link
                      to="/orders"
                      onClick={() => setAccountOpen(false)}
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-espresso-900 hover:bg-beige-100"
                    >
                      <Package className="w-4 h-4" /> My Orders &amp; Tracking
                    </Link>
                    <button
                      onClick={() => {
                        setAccountOpen(false);
                        logout();
                        navigate('/');
                      }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs text-rose-700 hover:bg-rose-50 mt-1"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Cart Trigger */}
            <button
              onClick={() => setDrawerOpen(true)}
              className="relative inline-flex items-center gap-2 px-3 py-2 rounded-full bg-espresso-900 hover:bg-rosegold-600 text-cream-100 transition-colors"
              aria-label="Open floral bag"
            >
              <ShoppingBag className="w-4 h-4" />
              <span className="text-xs font-medium hidden sm:inline">Bag</span>
              <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-blush-300 text-espresso-900 text-[10px] font-bold flex items-center justify-center">
                {cart.itemCount || 0}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-espresso-900/45 backdrop-blur-xs lg:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              className="w-80 max-w-[85vw] h-full bg-cream-100 p-6 flex flex-col justify-between overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              <div>
                <div className="flex items-center justify-between pb-4 border-b border-beige-200">
                  <Logo size="sm" />
                  <button
                    onClick={() => setMobileOpen(false)}
                    className="p-2 rounded-full hover:bg-beige-100"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleSearchSubmit} className="mt-4 relative">
                  <Search className="w-4 h-4 text-espresso-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search blooms & garlands..."
                    className="w-full pl-9 pr-4 py-2.5 text-sm rounded-full bg-beige-100 border border-beige-200 focus:outline-none"
                  />
                </form>

                <div className="mt-6 flex flex-col gap-1">
                  {NAV_LINKS.map((item) => (
                    <Link
                      key={item.label}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-3 rounded-xl text-base font-medium text-espresso-900 hover:bg-blush-50 flex items-center justify-between"
                    >
                      {item.label}
                      <Sparkles className="w-3.5 h-3.5 text-rosegold-400" />
                    </Link>
                  ))}
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={() => setMobileOpen(false)}
                      className="px-3 py-3 rounded-xl text-base font-semibold text-rosegold-600 hover:bg-blush-50"
                    >
                      Admin Dashboard
                    </Link>
                  )}
                </div>
              </div>

              <div className="pt-4 border-t border-beige-200 space-y-2">
                {isAuthenticated ? (
                  <>
                    <Link
                      to="/orders"
                      onClick={() => setMobileOpen(false)}
                      className="block w-full text-center py-2.5 rounded-full border border-beige-300 text-sm font-medium"
                    >
                      My Orders
                    </Link>
                    <button
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                      className="w-full py-2.5 rounded-full bg-espresso-900 text-cream-100 text-sm font-medium"
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="block w-full text-center py-2.5 rounded-full bg-espresso-900 text-cream-100 text-sm font-medium"
                  >
                    Sign In / Register
                  </Link>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

export default Header;
