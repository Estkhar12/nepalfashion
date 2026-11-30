import React, { useState, useEffect } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { StoreProvider, useStore } from './context/StoreContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { Collections } from './components/Collections';
import { WhyChooseUs } from './components/WhyChooseUs';
import { PromoBanner } from './components/PromoBanner';
import { Testimonials } from './components/Testimonials';
import { VisitStore } from './components/VisitStore';
import { Footer } from './components/Footer';
import { QuickViewModal } from './components/QuickViewModal';
import { CartDrawer } from './components/CartDrawer';
import { Toast } from './components/Toast';
import { CustomerAuthPage } from './components/CustomerAuthPage';
import { CustomerAccountPage } from './components/CustomerAccountPage';
import { AdminLayout } from './admin/AdminLayout';
import { AdminLogin } from './admin/AdminLogin';

// Protected Route Guard for Admin Portal
const ProtectedAdminRoute = ({ children }) => {
  const { isAdminAuthenticated } = useStore();
  const location = useLocation();

  if (!isAdminAuthenticated) {
    return <Navigate to="/admin/login" state={{ from: location }} replace />;
  }

  return children;
};

// Protected Route Guard for Customer Account Portal
const ProtectedCustomerRoute = ({ children }) => {
  const { isCustomerAuthenticated } = useStore();
  const location = useLocation();

  if (!isCustomerAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

// Storefront View (Landing Page with smooth section scrolling)
function StorefrontView({ onOpenCart }) {
  const {
    cartItems,
    addToCart,
    products,
  } = useStore();

  const location = useLocation();
  const [selectedItem, setSelectedItem] = useState(null);
  const [isQuickViewOpen, setIsQuickViewOpen] = useState(false);

  // Auto-scroll to specific sections when accessing /collection, /about, /contact
  useEffect(() => {
    if (location.pathname === '/collection' || location.pathname === '/new-arrivals') {
      setTimeout(() => {
        document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else if (location.pathname === '/about') {
      setTimeout(() => {
        document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else if (location.pathname === '/contact') {
      setTimeout(() => {
        document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    } else if (location.pathname === '/' || location.pathname === '/home') {
      if (!location.hash) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  }, [location.pathname]);

  const handleOpenQuickView = (item) => {
    setSelectedItem(item);
    setIsQuickViewOpen(true);
  };

  const handleCloseQuickView = () => {
    setIsQuickViewOpen(false);
    setSelectedItem(null);
  };

  const handleCategorySelectFromFooter = (categoryName) => {
    const matched = products.find(
      (c) =>
        c.name.toLowerCase() === categoryName.toLowerCase() ||
        c.subtitle.toLowerCase().includes(categoryName.toLowerCase())
    );
    if (matched) {
      handleOpenQuickView(matched);
    }
  };

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#FCF9F6] text-slate-800 flex flex-col font-sans overflow-x-hidden selection:bg-brand-pink selection:text-white">
      
      {/* 1. Top Navbar with Account, Phone CTA, Admin switch & Cart */}
      <Navbar
        cartCount={totalCartCount}
        onOpenCart={onOpenCart}
      />

      {/* Main Content Sections */}
      <main className="flex-grow">
        
        {/* 2. Hero Section */}
        <Hero
          onShopClick={() => {
            const el = document.getElementById('collection');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
          onContactClick={() => {
            const el = document.getElementById('contact');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 3. Explore Our Collections */}
        <Collections
          onSelectCollection={handleOpenQuickView}
          onAddToCart={addToCart}
        />

        {/* 4. Why Choose Nepal Fashion KTM */}
        <WhyChooseUs />

        {/* 5. Promotional Callout Banner */}
        <PromoBanner
          onShopNow={() => {
            const el = document.getElementById('collection');
            el?.scrollIntoView({ behavior: 'smooth' });
          }}
        />

        {/* 6. Testimonials */}
        <Testimonials />

        {/* 7. Visit Our Store */}
        <VisitStore />

      </main>

      {/* 8. Midnight Navy Footer */}
      <Footer
        onSelectCategory={handleCategorySelectFromFooter}
      />

      {/* Quick View Modal */}
      <QuickViewModal
        item={selectedItem}
        isOpen={isQuickViewOpen}
        onClose={handleCloseQuickView}
        onAddToCart={addToCart}
      />

    </div>
  );
}

// Top-Level App with Router Declarations
function AppContent() {
  const {
    toastMessage,
    setToastMessage,
    isAdminAuthenticated,
    isCustomerAuthenticated,
  } = useStore();
  const [isCartOpen, setIsCartOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    if (location.state?.openCart) {
      setIsCartOpen(true);
    }
  }, [location.state]);

  return (
    <>
      <Routes>
        {/* Public Storefront Routes */}
        <Route path="/" element={<StorefrontView onOpenCart={() => setIsCartOpen(true)} />} />
        <Route path="/home" element={<StorefrontView onOpenCart={() => setIsCartOpen(true)} />} />
        <Route path="/collection" element={<StorefrontView onOpenCart={() => setIsCartOpen(true)} />} />
        <Route path="/new-arrivals" element={<StorefrontView onOpenCart={() => setIsCartOpen(true)} />} />
        <Route path="/about" element={<StorefrontView onOpenCart={() => setIsCartOpen(true)} />} />
        <Route path="/contact" element={<StorefrontView onOpenCart={() => setIsCartOpen(true)} />} />

        {/* Customer Account & Authentication Routes */}
        <Route
          path="/login"
          element={
            isCustomerAuthenticated ? (
              <Navigate to="/account" replace />
            ) : (
              <CustomerAuthPage defaultMode="login" onOpenCart={() => setIsCartOpen(true)} />
            )
          }
        />
        <Route
          path="/register"
          element={
            isCustomerAuthenticated ? (
              <Navigate to="/account" replace />
            ) : (
              <CustomerAuthPage defaultMode="register" onOpenCart={() => setIsCartOpen(true)} />
            )
          }
        />
        <Route
          path="/account"
          element={
            <ProtectedCustomerRoute>
              <CustomerAccountPage onOpenCart={() => setIsCartOpen(true)} />
            </ProtectedCustomerRoute>
          }
        />

        {/* Admin Authentication Route */}
        <Route
          path="/admin/login"
          element={
            isAdminAuthenticated ? (
              <Navigate to="/admin/overview" replace />
            ) : (
              <AdminLogin />
            )
          }
        />

        {/* Protected Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedAdminRoute>
              <Navigate to="/admin/overview" replace />
            </ProtectedAdminRoute>
          }
        />
        <Route
          path="/admin/*"
          element={
            <ProtectedAdminRoute>
              <AdminLayout />
            </ProtectedAdminRoute>
          }
        />

        {/* Catch-all fallback Route */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>

      {/* Global Shopping Bag Drawer (accessible across storefront & account pages) */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />

      {/* Global Toast Notifications */}
      <Toast
        message={toastMessage}
        onClose={() => setToastMessage('')}
      />
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}
