import React, { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Package, 
  BarChart3, 
  Tag, 
  Users, 
  Settings, 
  Menu, 
  X, 
  LogOut, 
  Store, 
  ShieldCheck, 
  MoreHorizontal 
} from 'lucide-react';
import { BrandLogo } from '../components/Icons';
import { useStore } from '../context/StoreContext';
import { DashboardOverview } from './DashboardOverview';
import { ProductsManager } from './ProductsManager';
import { OrdersManager } from './OrdersManager';
import { ReportsAnalytics } from './ReportsAnalytics';
import { DiscountsManager } from './DiscountsManager';
import { CustomersManager } from './CustomersManager';
import { AdminSettings } from './AdminSettings';
import { InvoiceModal } from './InvoiceModal';

export const AdminLayout = () => {
  const { 
    apiConnected,
    isInvoiceOpen,
    logoutAdmin,
    orders, 
    products, 
    discounts,
    storeSettings,
    adminUser 
  } = useStore();

  const navigate = useNavigate();
  const location = useLocation();

  // Extract active tab from URL path (e.g. /admin/products -> 'products')
  const currentPath = location.pathname.replace('/admin/', '').replace('/admin', '') || 'overview';
  const activeTab = currentPath === '' ? 'overview' : currentPath;

  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const pendingOrdersCount = orders.filter((o) => o.orderStatus === 'Pending').length;

  const navItems = [
    { id: 'overview', path: '/admin/overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'products', path: '/admin/products', label: 'Products & Stock', icon: Package, badge: products.length },
    { id: 'orders', path: '/admin/orders', label: 'Orders & Invoices', icon: ShoppingBag, badge: pendingOrdersCount > 0 ? `${pendingOrdersCount} New` : null, badgeColor: 'bg-[#D81B60]' },
    { id: 'reports', path: '/admin/reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'discounts', path: '/admin/discounts', label: 'Discounts & Offers', icon: Tag, badge: discounts.filter(d => d.isActive).length },
    { id: 'customers', path: '/admin/customers', label: 'Customer Directory', icon: Users },
    { id: 'settings', path: '/admin/settings', label: 'Store & Tax Settings', icon: Settings },
  ];

  const mobileBottomItems = [
    { id: 'overview', path: '/admin/overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'products', path: '/admin/products', label: 'Products', icon: Package, badge: products.length },
    { id: 'orders', path: '/admin/orders', label: 'Orders', icon: ShoppingBag, badge: pendingOrdersCount > 0 ? pendingOrdersCount : null },
    { id: 'reports', path: '/admin/reports', label: 'Reports', icon: BarChart3 },
    { id: 'menu', label: 'Menu', icon: MoreHorizontal, isMenuTrigger: true },
  ];

  const handleTabClick = (item) => {
    navigate(item.path);
    setMobileSidebarOpen(false);
  };

  const handleLogout = () => {
    logoutAdmin();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9] text-slate-800 flex flex-col antialiased pb-16 lg:pb-0 print:pb-0 print:bg-white">
      
      {/* 1. TOP HEADER / APP BAR */}
      <header className="sticky top-0 z-30 bg-[#0B192C] text-white border-b border-slate-800 shadow-md">
        <div className="px-3 sm:px-6 py-2.5 sm:py-3 flex items-center justify-between">
          
          {/* Left: Mobile Toggle & Brand Logo */}
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="lg:hidden p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
              aria-label="Toggle Navigation Drawer"
            >
              {mobileSidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <Link to="/admin/overview" className="cursor-pointer flex items-center">
              <BrandLogo light={true} className="h-8 sm:h-10" />
            </Link>

            <span className="hidden md:inline-block bg-[#D81B60] text-white text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ml-2">
              Admin Portal
            </span>
            <span
              className={`hidden sm:inline-flex items-center gap-1.5 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                apiConnected
                  ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/60'
                  : 'bg-amber-950/60 text-amber-300 border-amber-700/60'
              }`}
            >
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  apiConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
                }`}
              />
              {apiConnected ? 'MongoDB Live' : 'Offline Demo'}
            </span>
          </div>

          {/* Right: Quick Storefront Switch, Profile & Logout */}
          <div className="flex items-center gap-2 sm:gap-3">
            
            {/* View Storefront */}
            <Link
              to="/"
              className="flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 hover:text-white px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-semibold transition-all border border-slate-700 shadow-sm"
              title="Return to Public Customer Website"
            >
              <Store className="w-3.5 h-3.5 text-pink-400" />
              <span className="hidden sm:inline">Storefront</span>
            </Link>

            {/* Logout Button */}
            <button
              onClick={handleLogout}
              className="flex items-center gap-1 bg-red-950/60 hover:bg-red-900 text-red-300 hover:text-white px-2.5 sm:px-3 py-1.5 rounded-xl text-xs font-bold transition-all border border-red-800/60"
              title="Sign Out of Admin"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Logout</span>
            </button>

            {/* Admin Avatar */}
            <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="w-8 h-8 rounded-full bg-slate-700 border border-pink-400/40 flex items-center justify-center text-pink-300 font-bold text-xs">
                EA
              </div>
              <div className="text-left leading-tight">
                <span className="block text-xs font-bold text-slate-200">{adminUser.name}</span>
                <span className="block text-[10px] text-pink-400 font-medium">{adminUser.role}</span>
              </div>
            </div>

          </div>

        </div>
      </header>

      {/* 2. BODY: SIDEBAR + MAIN CONTENT (Hidden during Tax Invoice print) */}
      <div className={`flex flex-1 relative ${isInvoiceOpen ? 'print:hidden' : ''}`}>
        
        {/* SIDEBAR NAVIGATION (Desktop & Mobile Slide-out Drawer) */}
        <aside
          className={`fixed lg:sticky top-0 lg:top-[57px] z-40 lg:z-10 h-screen lg:h-[calc(100vh-57px)] w-64 sm:w-72 lg:w-64 bg-white border-r border-slate-200 flex flex-col justify-between transition-transform duration-300 ease-out shadow-2xl lg:shadow-none ${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
          }`}
        >
          {/* Top of Sidebar */}
          <div className="p-4 space-y-4 overflow-y-auto max-h-[calc(100vh-140px)]">
            
            {/* Mobile close button inside drawer */}
            <div className="flex lg:hidden items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-brand-pink" />
                <span className="font-serif font-bold text-sm text-[#0B192C]">Admin Navigation</span>
              </div>
              <button
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Nav list */}
            <nav className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleTabClick(item)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-pink-50 text-[#D81B60] shadow-sm'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-[#D81B60]' : 'text-slate-400'}`} />
                      <span>{item.label}</span>
                    </div>

                    {item.badge && (
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          item.badgeColor
                            ? `${item.badgeColor} text-white`
                            : isActive
                            ? 'bg-[#D81B60] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

          </div>

          {/* Bottom Store Profile Card */}
          <div className="p-4 border-t border-slate-100 bg-slate-50/70 m-3 rounded-2xl space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-bold text-[#0B192C] truncate">Nepal Fashion KTM</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </div>
            <p className="text-[11px] text-slate-500 font-mono">PAN: {storeSettings.panNumber}</p>
            <button
              onClick={handleLogout}
              className="w-full flex items-center justify-center gap-1.5 py-1.5 mt-1 rounded-lg text-[11px] font-bold text-red-600 hover:bg-red-50 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out Admin</span>
            </button>
          </div>

        </aside>

        {/* Backdrop for mobile drawer */}
        {mobileSidebarOpen && (
          <div
            onClick={() => setMobileSidebarOpen(false)}
            className="fixed inset-0 z-30 bg-black/60 backdrop-blur-xs lg:hidden animate-fadeIn"
          ></div>
        )}

        {/* 3. MAIN CONTENT WORKSPACE (Routed Dynamically) */}
        <main className="flex-1 p-3 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          {activeTab === 'overview' && <DashboardOverview />}
          {activeTab === 'products' && <ProductsManager />}
          {activeTab === 'orders' && <OrdersManager />}
          {activeTab === 'reports' && <ReportsAnalytics />}
          {activeTab === 'discounts' && <DiscountsManager />}
          {activeTab === 'customers' && <CustomersManager />}
          {activeTab === 'settings' && <AdminSettings />}
        </main>

      </div>

      {/* 4. MOBILE BOTTOM NAVIGATION BAR (Instant single-thumb reach) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#0B192C] border-t border-slate-800 text-slate-300 py-1.5 px-2 flex justify-around items-center shadow-2xl">
        {mobileBottomItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => {
                if (item.isMenuTrigger) {
                  setMobileSidebarOpen(true);
                } else {
                  handleTabClick(item);
                }
              }}
              className={`flex flex-col items-center py-1 px-2 rounded-xl transition-all relative ${
                isActive
                  ? 'text-pink-400 font-bold'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <div className="relative">
                <Icon className="w-5 h-5" />
                {item.badge && (
                  <span className="absolute -top-1 -right-2 bg-[#D81B60] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </div>
              <span className="text-[10px] tracking-tight mt-0.5">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Invoice Modal for any active order */}
      <InvoiceModal />

    </div>
  );
};
