import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import Header from './components/Header';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import SupportChatWidget from './components/SupportChatWidget';

const HomePage = lazy(() => import('./pages/HomePage'));
const ProductsPage = lazy(() => import('./pages/ProductsPage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const PcBuilderPage = lazy(() => import('./pages/PcBuilderPage'));
const ComparePage = lazy(() => import('./pages/ComparePage'));
const CartPage = lazy(() => import('./pages/CartPage'));
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'));
const TrackOrderPage = lazy(() => import('./pages/TrackOrderPage'));
const OffersPage = lazy(() => import('./pages/OffersPage'));
const BranchesPage = lazy(() => import('./pages/BranchesPage'));
const AccountPage = lazy(() => import('./pages/AccountPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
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
            <Suspense
              fallback={
                <div className="min-h-[40vh] flex items-center justify-center" role="status">
                  <span className="text-sm font-semibold text-slate-500">Loading page...</span>
                </div>
              }
            >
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
            </Suspense>
          </main>
          <Footer />
          <SupportChatWidget />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
