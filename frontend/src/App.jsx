
import React, { useEffect } from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';

import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import { AdminRoute, ProtectedRoute } from './components/ProtectedRoute';

import AuthModal from './components/AuthModal';
import { useAuth } from './context/AuthContext';

import HomePage from './pages/HomePage';
import ShopPage from './pages/ShopPage';
import ProductDetailPage from './pages/ProductDetailPage';
import CustomizePage from './pages/CustomizePage';
import CartPage from './pages/CartPage';
import WishlistPage from './pages/WishlistPage';
import CheckoutPage from './pages/CheckoutPage';
import { OrderDetailPage, OrdersPage } from './pages/OrdersPage';
import AccountPage from './pages/AccountPage';
import { LoginPage, RegisterPage } from './pages/AuthPages';

import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCustomers from './pages/admin/AdminCustomers';

import {
  AdminBanners,
  AdminCoupons,
  AdminCustomOrders,
  AdminReviews,
} from './pages/admin/AdminManagement';

const ScrollToTop = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, search]);

  return null;
};

const StorefrontLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col bg-cream-100 text-espresso-900">
    <Header />
    <CartDrawer />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);

const App = () => {
  const { isAuthenticated, loading } = useAuth();

  return (
    <>
      <ScrollToTop />

      <Routes>
        {/* Customer Storefront Routes */}
        <Route
          path="/"
          element={
            <StorefrontLayout>
              <HomePage />
            </StorefrontLayout>
          }
        />

        <Route
          path="/shop"
          element={
            <StorefrontLayout>
              <ShopPage />
            </StorefrontLayout>
          }
        />

        <Route
          path="/product/:slug"
          element={
            <StorefrontLayout>
              <ProductDetailPage />
            </StorefrontLayout>
          }
        />

        <Route
          path="/customize"
          element={
            <StorefrontLayout>
              <CustomizePage />
            </StorefrontLayout>
          }
        />

        <Route
          path="/cart"
          element={
            <StorefrontLayout>
              <CartPage />
            </StorefrontLayout>
          }
        />

        <Route
          path="/wishlist"
          element={
            <StorefrontLayout>
              <WishlistPage />
            </StorefrontLayout>
          }
        />

        <Route
          path="/login"
          element={
            <StorefrontLayout>
              <LoginPage />
            </StorefrontLayout>
          }
        />

        <Route
          path="/register"
          element={
            <StorefrontLayout>
              <RegisterPage />
            </StorefrontLayout>
          }
        />

        {/* Protected Customer Routes */}
        <Route
          path="/checkout"
          element={
            <StorefrontLayout>
              <ProtectedRoute>
                <CheckoutPage />
              </ProtectedRoute>
            </StorefrontLayout>
          }
        />

        <Route
          path="/orders"
          element={
            <StorefrontLayout>
              <ProtectedRoute>
                <OrdersPage />
              </ProtectedRoute>
            </StorefrontLayout>
          }
        />

        <Route
          path="/orders/:id"
          element={
            <StorefrontLayout>
              <ProtectedRoute>
                <OrderDetailPage />
              </ProtectedRoute>
            </StorefrontLayout>
          }
        />

        <Route
          path="/account"
          element={
            <StorefrontLayout>
              <ProtectedRoute>
                <AccountPage />
              </ProtectedRoute>
            </StorefrontLayout>
          }
        />

        {/* Protected Admin Dashboard Routes */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminOverview />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="inventory" element={<AdminProducts inventoryMode />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="banners" element={<AdminBanners />} />
          <Route path="custom-orders" element={<AdminCustomOrders />} />
        </Route>
      </Routes>

      {/* Login / Signup Popup */}
      {!loading && !isAuthenticated && <AuthModal />}
    </>
  );
};

export default App;
