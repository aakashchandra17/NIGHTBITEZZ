import React from 'react';
import { BrowserRouter, Routes, Route, Outlet, Navigate } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { StoreProvider } from './context/StoreContext';
import { AuthProvider } from './context/AuthContext';
import { AdminAuthProvider } from './context/AdminAuthContext';
import { CartProvider, useCart } from './context/CartContext';

import NeonCursor from './components/common/NeonCursor';
import LoadingScreen from './components/common/LoadingScreen';
import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import CartDrawer from './components/common/CartDrawer';
import ProtectedRoute from './components/common/ProtectedRoute';
import AdminProtectedRoute from './components/common/AdminProtectedRoute';

import HomePage from './pages/customer/HomePage';
import ExploreSnacksPage from './pages/customer/ExploreSnacksPage';
import ProductDetailPage from './pages/customer/ProductDetailPage';
import LoginPage from './pages/customer/LoginPage';
import RegisterPage from './pages/customer/RegisterPage';
import ForgotPasswordPage from './pages/customer/ForgotPasswordPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrderSuccessPage from './pages/customer/OrderSuccessPage';
import MyOrdersPage from './pages/customer/MyOrdersPage';
import AccountPage from './pages/customer/AccountPage';
import LegalPage from './pages/customer/LegalPage';

import AdminLoginPage from './pages/admin/AdminLoginPage';
import AdminLayout from './pages/admin/AdminLayout';
import AdminOverview from './pages/admin/AdminOverview';
import AdminProducts from './pages/admin/AdminProducts';
import AdminCategories from './pages/admin/AdminCategories';
import AdminInventory from './pages/admin/AdminInventory';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminAnalytics from './pages/admin/AdminAnalytics';
import AdminHostels from './pages/admin/AdminHostels';
import AdminSettings from './pages/admin/AdminSettings';

function CartToastBanner() {
  const { cartToast } = useCart();
  if (!cartToast) return null;
  return (
    <div
      className={`fixed bottom-5 right-5 z-[95] px-4 py-3 rounded-2xl text-xs font-heading font-bold shadow-2xl border backdrop-blur-md ${
        cartToast.type === 'error'
          ? 'bg-[#FF36C9]/20 border-[#FF36C9] text-white'
          : 'bg-[#101426]/95 border-[#00D9FF] text-[#00D9FF]'
      }`}
    >
      {cartToast.message}
    </div>
  );
}

function CustomerShell() {
  return (
    <div className="min-h-screen bg-[#050610] text-white flex flex-col">
      <LoadingScreen />
      <NeonCursor />
      <Navbar />
      <CartDrawer />
      <CartToastBanner />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <StoreProvider>
        <AuthProvider>
          <AdminAuthProvider>
            <CartProvider>
              <AnimatePresence mode="wait">
                <Routes>
                  {/* Customer Storefront Experience */}
                  <Route element={<CustomerShell />}>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/snacks" element={<ExploreSnacksPage />} />
                    <Route path="/snacks/:idOrSlug" element={<ProductDetailPage />} />
                    <Route path="/login" element={<LoginPage />} />
                    <Route path="/register" element={<RegisterPage />} />
                    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                    <Route path="/terms" element={<LegalPage type="terms" />} />
                    <Route path="/privacy" element={<LegalPage type="privacy" />} />

                    <Route
                      path="/checkout"
                      element={
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/orders/success/:orderId"
                      element={
                        <ProtectedRoute>
                          <OrderSuccessPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/orders"
                      element={
                        <ProtectedRoute>
                          <MyOrdersPage />
                        </ProtectedRoute>
                      }
                    />
                    <Route
                      path="/account"
                      element={
                        <ProtectedRoute>
                          <AccountPage />
                        </ProtectedRoute>
                      }
                    />
                  </Route>

                  {/* Completely Separate Admin Application Experience */}
                  <Route path="/admin/login" element={<AdminLoginPage />} />
                  <Route
                    path="/admin/dashboard"
                    element={
                      <AdminProtectedRoute>
                        <AdminLayout />
                      </AdminProtectedRoute>
                    }
                  >
                    <Route index element={<AdminOverview />} />
                    <Route path="products" element={<AdminProducts />} />
                    <Route path="categories" element={<AdminCategories />} />
                    <Route path="inventory" element={<AdminInventory />} />
                    <Route path="orders" element={<AdminOrders />} />
                    <Route path="customers" element={<AdminCustomers />} />
                    <Route path="analytics" element={<AdminAnalytics />} />
                    <Route path="hostels" element={<AdminHostels />} />
                    <Route path="settings" element={<AdminSettings />} />
                  </Route>

                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </AnimatePresence>
            </CartProvider>
          </AdminAuthProvider>
        </AuthProvider>
      </StoreProvider>
    </BrowserRouter>
  );
}
