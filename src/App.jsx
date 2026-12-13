import React, { lazy, Suspense, useCallback, useRef, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';

// Global Contexts
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { ToastProvider } from './context/ToastContext';
import { WishlistProvider } from './context/WishlistContext';
import { ThemeProvider, useTheme } from './components/ThemeProvider';

// Layout & Core Infrastructure Components
import ErrorBoundary from './components/ErrorBoundary';
import GlassNavbar from './components/GlassNavbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import CartDrawer from './components/CartDrawer';
import ToastContainer from './components/ToastContainer';
import CookieConsent from './components/CookieConsent';
import BrandLoader from './components/BrandLoader';
import './styles/premium-commerce.css';

// Global Scroll Observer for smooth reveals
function GlobalScrollObserver() {
  const { pathname } = useLocation();

  useEffect(() => {
    const revealSelector = '.reveal, .reveal-left, .reveal-right, .reveal-scale';

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches ?? true;
    const observer = !reducedMotion && 'IntersectionObserver' in window
      ? new IntersectionObserver(entries => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              entry.target.classList.add('visible');
              observer.unobserve(entry.target);
            }
          }
        }, { threshold: 0.05, rootMargin: '100px 0px' })
      : null;
    const watch = el => {
      if (!el.classList.contains('visible')) {
        if (observer) observer.observe(el);
        else el.classList.add('visible');
      }
    };
    document.querySelectorAll(revealSelector).forEach(watch);
    if (typeof MutationObserver !== 'function') return () => observer?.disconnect();
    const mutations = new MutationObserver(records => {
      for (const record of records) {
        for (const node of record.addedNodes) {
          if (node.nodeType !== 1) continue;
          if (node.matches(revealSelector)) watch(node);
          node.querySelectorAll(revealSelector).forEach(watch);
        }
        for (const node of record.removedNodes) {
          if (node.nodeType !== 1 || !observer) continue;
          if (node.matches(revealSelector)) observer.unobserve(node);
          node.querySelectorAll(revealSelector).forEach(el => observer.unobserve(el));
        }
      }
    });
    mutations.observe(document.body, { childList: true, subtree: true });
    return () => { observer?.disconnect(); mutations.disconnect(); };
  }, [pathname]);

  return null;
}

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

// Lazy-loaded pages with Suspense chunks
const Homepage = lazy(() => import('./pages/Homepage'));
const MenuPage = lazy(() => import('./pages/MenuPage'));
const Categories = lazy(() => import('./pages/Categories'));
const ProductDetail = lazy(() => import('./pages/ProductDetail'));
const Wholesale = lazy(() => import('./pages/Wholesale'));
const Account = lazy(() => import('./pages/Account'));
const Cart = lazy(() => import('./pages/Cart'));
const Checkout = lazy(() => import('./pages/Checkout'));
const OrderHistory = lazy(() => import('./pages/OrderHistory'));
const About = lazy(() => import('./pages/About'));
const ContactUs = lazy(() => import('./pages/ContactUs'));
const FAQ = lazy(() => import('./pages/FAQ'));
const Privacy = lazy(() => import('./pages/Privacy'));
const Terms = lazy(() => import('./pages/Terms'));
const ShippingPolicy = lazy(() => import('./pages/ShippingPolicy'));
const ReturnPolicy = lazy(() => import('./pages/ReturnPolicy'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const TrackOrder = lazy(() => import('./pages/TrackOrder'));

const AppContent = () => {
  const { theme, toggleTheme } = useTheme();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const cartButtonRef = useRef(null);
  const location = useLocation();

  const handleOpenCart = useCallback(() => {
    setIsCartOpen(true);
  }, []);

  const handleCloseCart = useCallback(() => {
    setIsCartOpen(false);
  }, []);

  return (
    <div className={`app-container ${location.pathname === "/checkout" ? "re-checkout-route" : ""}`}>
      <a href="#main-content" className="re-skip-link">Skip to content</a>
      <GlobalScrollObserver />
      <ScrollToTop />

      <ErrorBoundary fallback={<nav className="container section"><a href="/">Home</a> · <a href="/categories">Shop</a> · <a href="/menu">Menu</a></nav>} key={"header-"+location.pathname}>
      <GlassNavbar
        theme={theme}
        toggleTheme={toggleTheme}
        onCartClick={handleOpenCart}
        cartButtonRef={(node) => {
          cartButtonRef.current = node;
        }}
      />
      </ErrorBoundary>

      <main className="main-content" id="main-content">
        <ErrorBoundary key={location.pathname}>
        <Suspense
          fallback={<BrandLoader message="Loading Roshan Enterprises..." />}
        >
          <Routes location={location}>
            <Route
              path="/"
              element={<Homepage onOpenCart={handleOpenCart} cartButtonRef={cartButtonRef} />}
            />
            <Route path="/categories" element={<Categories />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/wholesale" element={<Wholesale />} />
            <Route path="/products" element={<Categories />} />
            <Route path="/products/:id" element={<ProductDetail />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/wishlist" element={<Wishlist />} />
            <Route path="/account" element={<Account />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/orders" element={<OrderHistory />} />
            <Route path="/about" element={<About />} />
            <Route path="/contact" element={<ContactUs />} />
            <Route path="/faq" element={<FAQ />} />
            <Route path="/privacy" element={<Privacy />} />
            <Route path="/terms" element={<Terms />} />
            <Route path="/shipping-policy" element={<ShippingPolicy />} />
            <Route path="/return-policy" element={<ReturnPolicy />} />
            <Route path="/track-order" element={<TrackOrder />} />
            <Route path="*" element={<Categories />} />
          </Routes>
        </Suspense>
        </ErrorBoundary>
      </main>

      <CartDrawer isOpen={isCartOpen} onClose={handleCloseCart} />
      {location.pathname!=="/menu" && <Footer />}
      <ToastContainer />
      <CookieConsent />
    </div>
  );
};

function App() {
  return (
    <ErrorBoundary>
      <ToastProvider>
        <AuthProvider>
          <WishlistProvider>
            <CartProvider>
              <ThemeProvider>
                <Router>
                  <AppContent />
                </Router>
              </ThemeProvider>
            </CartProvider>
          </WishlistProvider>
        </AuthProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default App;
