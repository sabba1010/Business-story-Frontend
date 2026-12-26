import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import SupportChatWidget from './components/SupportChatWidget';

import HomePage from './pages/HomePage';
import ProductsPage from './pages/ProductsPage';
import ProductDetailPage from './pages/ProductDetailPage';
import PcBuilderPage from './pages/PcBuilderPage';
import ComparePage from './pages/ComparePage';
import CartPage from './pages/CartPage';
import CheckoutPage from './pages/CheckoutPage';
import TrackOrderPage from './pages/TrackOrderPage';
import OffersPage from './pages/OffersPage';
import BranchesPage from './pages/BranchesPage';
import AccountPage from './pages/AccountPage';
import AdminPage from './pages/AdminPage';

function ScrollToTop() {
  const { pathname, search } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname, search]);
  return null;
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <ScrollToTop />
        <div className="min-h-screen flex flex-col bg-[#f7f8fa] dark:bg-[#05080e] text-[#0b1220] dark:text-slate-100 transition-colors">
          <Header />
          <CartDrawer />
          <main className="flex-1">
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/products" element={<ProductsPage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/pc-builder" element={<PcBuilderPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/checkout" element={<CheckoutPage />} />
              <Route path="/track-order" element={<TrackOrderPage />} />
              <Route path="/offers" element={<OffersPage />} />
              <Route path="/branches" element={<BranchesPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/admin" element={<AdminPage />} />
              <Route
                path="*"
                element={
                  <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
                    <div className="text-6xl font-extrabold text-[#EF4A23]">404</div>
                    <h1 className="text-2xl font-extrabold">Page Not Found</h1>
                    <p className="text-sm text-slate-500">
                      The page you&apos;re looking for doesn&apos;t exist or has been moved.
                    </p>
                    <Link
                      to="/"
                      className="inline-block px-6 py-3 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white font-bold text-sm transition"
                    >
                      Back to Homepage
                    </Link>
                  </div>
                }
              />
            </Routes>
          </main>
          <Footer />
          <SupportChatWidget />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
