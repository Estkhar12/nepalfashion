import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Package,
  Heart,
  User,
  Award,
  Tag,
  LogOut,
  Search,
  RefreshCw,
  Eye,
  ShoppingBag,
  Trash2,
  Save,
  Copy,
  Check,
  Sparkles,
  ArrowRight,
  MapPin,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { CustomerOrderDetailsModal } from './CustomerOrderDetailsModal';
import { QuickViewModal } from './QuickViewModal';

export const CustomerAccountPage = ({ onOpenCart }) => {
  const {
    customerUser,
    customerOrders,
    wishlist,
    products,
    discounts,
    cartItems,
    logoutCustomer,
    updateCustomerProfile,
    toggleWishlist,
    refreshCustomerOrders,
    addToCart,
    showToast,
  } = useStore();

  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('orders'); // 'orders' | 'wishlist' | 'profile' | 'offers'
  const [orderSearch, setOrderSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [quickViewItem, setQuickViewItem] = useState(null);
  const [copiedCode, setCopiedCode] = useState('');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Profile Form State
  const [profileForm, setProfileForm] = useState({
    name: customerUser?.name || '',
    email: customerUser?.email || '',
    city: customerUser?.city || 'Kathmandu',
    address: customerUser?.address || '',
  });
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  useEffect(() => {
    if (customerUser) {
      setProfileForm({
        name: customerUser.name || '',
        email: customerUser.email || '',
        city: customerUser.city || 'Kathmandu',
        address: customerUser.address || '',
      });
    }
  }, [customerUser]);

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const lifetimeSpent = customerOrders.reduce(
    (sum, o) => sum + (o.orderStatus !== 'Cancelled' ? o.total : 0),
    0
  );
  const computedSpent = Math.max(lifetimeSpent, customerUser?.totalSpent || 0);
  const nextTierGoal = computedSpent >= 25000 ? 25000 : computedSpent >= 10000 ? 25000 : 10000;
  const nextTierName = computedSpent >= 25000 ? 'VIP Gold Maxed!' : computedSpent >= 10000 ? 'VIP Gold' : 'Silver';
  const progressPct = Math.min(100, Math.round((computedSpent / nextTierGoal) * 100));

  const savedProducts = products.filter(
    (p) => wishlist.includes(p.id) || wishlist.includes(p.slug) || wishlist.includes(p._id)
  );

  const filteredOrders = customerOrders.filter((o) => {
    const matchesStatus = statusFilter === 'ALL' || o.orderStatus === statusFilter;
    const term = orderSearch.trim().toLowerCase();
    const matchesSearch =
      !term ||
      o.id.toLowerCase().includes(term) ||
      o.items?.some((it) => it.name.toLowerCase().includes(term));
    return matchesStatus && matchesSearch;
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await refreshCustomerOrders();
    setIsRefreshing(false);
    showToast('Orders synced!');
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setIsSavingProfile(true);
    await updateCustomerProfile(profileForm);
    setIsSavingProfile(false);
  };

  const handleCopyCoupon = (code) => {
    navigator.clipboard?.writeText(code);
    setCopiedCode(code);
    showToast(`Copied coupon "${code}"! Apply it in your Shopping Bag.`);
    setTimeout(() => setCopiedCode(''), 2500);
  };

  const handleLogout = () => {
    logoutCustomer();
    navigate('/');
  };

  const statusBadgeClass = (status) => {
    if (status === 'Delivered') return 'bg-emerald-100 text-emerald-700';
    if (status === 'Shipped') return 'bg-blue-100 text-blue-700';
    if (status === 'Processing') return 'bg-amber-100 text-amber-700';
    if (status === 'Cancelled') return 'bg-red-100 text-red-700';
    return 'bg-pink-100 text-[#D81B60]';
  };

  return (
    <div className="min-h-screen bg-[#FCF9F6] text-slate-800 flex flex-col font-sans overflow-x-hidden">
      <Navbar cartCount={totalCartCount} onOpenCart={onOpenCart} />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        
        {/* Top Member Welcome & Loyalty Banner */}
        <div className="bg-gradient-to-r from-[#0B192C] via-[#172A46] to-[#4F0D32] text-white rounded-3xl p-6 sm:p-8 shadow-xl">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 bg-amber-400/20 border border-amber-300/40 text-amber-200 text-[11px] font-bold px-3 py-0.5 rounded-full uppercase">
                  <Award className="w-3.5 h-3.5" />
                  {customerUser?.tier || 'Bronze'} Member
                </span>
                <span className="text-xs text-slate-300 font-mono">{customerUser?.phone}</span>
              </div>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold">
                Namaste, {customerUser?.name || 'Valued Shopper'}!
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-pink-300" />
                <span>
                  {customerUser?.address || 'Add your Kathmandu delivery address in Profile'} •{' '}
                  {customerUser?.city || 'Kathmandu'}
                </span>
              </p>
            </div>

            {/* Stats & Logout */}
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-2.5 text-center">
                <span className="text-[10px] uppercase text-pink-200 font-bold block">My Orders</span>
                <span className="font-serif font-bold text-lg">{customerOrders.length}</span>
              </div>

              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-2.5 text-center">
                <span className="text-[10px] uppercase text-pink-200 font-bold block">Total Spent</span>
                <span className="font-serif font-bold text-lg font-mono">
                  Rs. {computedSpent.toLocaleString()}
                </span>
              </div>

              <div className="bg-white/10 backdrop-blur-sm border border-white/15 rounded-2xl px-4 py-2.5 text-center">
                <span className="text-[10px] uppercase text-pink-200 font-bold block">Wishlist</span>
                <span className="font-serif font-bold text-lg">{savedProducts.length}</span>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 bg-red-500/20 hover:bg-red-500/30 border border-red-400/40 text-red-200 hover:text-white px-4 py-2.5 rounded-2xl text-xs font-bold transition-all"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>

          {/* Loyalty Progress Bar */}
          <div className="mt-5 pt-4 border-t border-white/10">
            <div className="flex justify-between text-[11px] text-slate-200 mb-1.5">
              <span>Loyalty Progress toward {nextTierName}</span>
              <span className="font-mono font-bold">{progressPct}%</span>
            </div>
            <div className="w-full h-2 bg-white/15 rounded-full overflow-hidden">
              <div
                style={{ width: `${progressPct}%` }}
                className="h-full bg-gradient-to-r from-[#FF4081] to-amber-300 rounded-full transition-all duration-500"
              />
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-[#ECDCCB] shadow-sm">
          {[
            { id: 'orders', label: `My Orders (${customerOrders.length})`, icon: Package },
            { id: 'wishlist', label: `Saved Wishlist (${savedProducts.length})`, icon: Heart },
            { id: 'profile', label: 'Profile & Address', icon: User },
            { id: 'offers', label: 'Festival Offers', icon: Tag },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  active
                    ? 'bg-[#D81B60] text-white shadow-sm'
                    : 'text-slate-600 hover:bg-[#FAF3EC] hover:text-[#0B192C]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: MY ORDERS & DETAILS */}
        {activeTab === 'orders' && (
          <div className="space-y-4 animate-fadeIn">
            <div className="bg-white p-4 rounded-2xl border border-[#ECDCCB] flex flex-col sm:flex-row gap-3 justify-between items-center">
              <div className="relative w-full sm:w-80">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search by Order ID or garment name..."
                  value={orderSearch}
                  onChange={(e) => setOrderSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                />
              </div>

              <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                >
                  <option value="ALL">All Statuses</option>
                  <option value="Pending">Pending</option>
                  <option value="Processing">Processing</option>
                  <option value="Shipped">Shipped</option>
                  <option value="Delivered">Delivered</option>
                  <option value="Cancelled">Cancelled</option>
                </select>

                <button
                  type="button"
                  onClick={handleRefresh}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 hover:border-[#D81B60] text-xs font-bold text-slate-700"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>Sync</span>
                </button>
              </div>
            </div>

            {filteredOrders.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#ECDCCB] p-10 text-center space-y-3">
                <Package className="w-10 h-10 text-pink-300 mx-auto" />
                <h3 className="font-serif font-bold text-lg text-[#0B192C]">No orders found yet</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Ready to explore our newest Sarees, Kurtis, and Ethnic Sets? Any order you place with your phone number appears right here!
                </p>
                <Link
                  to="/collection"
                  className="inline-flex items-center gap-2 bg-[#D81B60] text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider shadow"
                >
                  <span>Browse Collections</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {filteredOrders.map((order) => (
                  <div
                    key={order.id}
                    className="bg-white rounded-2xl border border-[#ECDCCB] hover:border-[#D81B60] p-4 sm:p-5 shadow-sm transition-all flex flex-col md:flex-row md:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-sm text-[#0B192C]">
                          {order.id}
                        </span>
                        <span
                          className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${statusBadgeClass(
                            order.orderStatus
                          )}`}
                        >
                          {order.orderStatus}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(order.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </span>
                      </div>

                      <p className="text-xs text-slate-600">
                        {order.items
                          ?.map((it) => `${it.name} (${it.selectedSize}) × ${it.quantity}`)
                          .join(', ')}
                      </p>

                      <p className="text-[11px] text-slate-500">
                        Payment: <strong>{order.paymentMethod}</strong> ({order.paymentStatus}) •{' '}
                        Deliver to: {order.customer?.address}
                      </p>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-4 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                      <div className="text-left md:text-right">
                        <span className="text-[10px] text-slate-400 uppercase font-bold block">
                          Order Total
                        </span>
                        <span className="font-mono font-bold text-base text-[#D81B60]">
                          Rs. {order.total.toLocaleString()}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        className="flex items-center gap-1.5 bg-[#0B192C] hover:bg-[#D81B60] text-white px-4 py-2 rounded-xl text-xs font-bold transition-colors shadow-sm"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Order Details</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: SAVED WISHLIST */}
        {activeTab === 'wishlist' && (
          <div className="animate-fadeIn">
            {savedProducts.length === 0 ? (
              <div className="bg-white rounded-3xl border border-[#ECDCCB] p-10 text-center space-y-3">
                <Heart className="w-10 h-10 text-pink-300 mx-auto" />
                <h3 className="font-serif font-bold text-lg text-[#0B192C]">Your Wishlist is empty</h3>
                <p className="text-xs text-slate-500">
                  Tap the heart icon on any collection item to save your favorite styles for later!
                </p>
                <Link
                  to="/collection"
                  className="inline-flex items-center gap-2 bg-[#D81B60] text-white px-5 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider shadow"
                >
                  <span>Explore Fashion</span>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {savedProducts.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-[#ECDCCB] overflow-hidden shadow-sm flex flex-col"
                  >
                    <div
                      onClick={() => setQuickViewItem(item)}
                      className="aspect-[3/4] bg-[#FAF3EC] relative cursor-pointer overflow-hidden"
                    >
                      <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleWishlist(item.id);
                        }}
                        className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 text-red-500 flex items-center justify-center shadow"
                        title="Remove from Wishlist"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                      <div>
                        <h4 className="font-serif font-bold text-sm text-[#0B192C] uppercase">
                          {item.name}
                        </h4>
                        <p className="text-xs text-slate-500">{item.subtitle}</p>
                        <p className="font-mono font-bold text-[#D81B60] text-sm mt-1">
                          Rs. {item.price.toLocaleString()}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart({
                            ...item,
                            selectedSize: item.availableSizes?.[0] || 'M',
                            selectedColor: item.colors?.[0] || '#D81B60',
                            quantity: 1,
                          })
                        }
                        className="w-full flex items-center justify-center gap-1.5 bg-[#D81B60] hover:bg-[#C2185B] text-white py-2 rounded-xl text-xs font-bold"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Add to Bag</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: PROFILE & DELIVERY ADDRESS */}
        {activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-white rounded-3xl border border-[#ECDCCB] p-6 sm:p-8 max-w-2xl space-y-4 shadow-sm animate-fadeIn text-xs"
          >
            <div>
              <h3 className="font-serif font-bold text-lg text-[#0B192C]">
                Saved Profile & Delivery Details
              </h3>
              <p className="text-slate-500 mt-0.5">
                These details automatically prefill your Shopping Bag checkout for faster Kathmandu delivery.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Email Address</label>
                <input
                  type="email"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">City</label>
                <select
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                >
                  <option value="Kathmandu">Kathmandu</option>
                  <option value="Lalitpur">Lalitpur</option>
                  <option value="Bhaktapur">Bhaktapur</option>
                  <option value="Pokhara">Pokhara</option>
                  <option value="Other Nepal City">Other Nepal City</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-700 uppercase mb-1">Phone (Account ID)</label>
                <input
                  type="text"
                  disabled
                  value={customerUser?.phone || ''}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-mono text-slate-500"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 uppercase mb-1">
                Default Delivery Address
              </label>
              <input
                type="text"
                value={profileForm.address}
                onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                placeholder="House No., Street, Area in Kathmandu"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
              />
            </div>

            <button
              type="submit"
              disabled={isSavingProfile}
              className="inline-flex items-center gap-2 bg-[#D81B60] hover:bg-[#C2185B] text-white px-6 py-2.5 rounded-xl font-bold text-xs uppercase tracking-wider shadow"
            >
              <Save className="w-4 h-4" />
              <span>{isSavingProfile ? 'Saving...' : 'Save Delivery Profile'}</span>
            </button>
          </form>
        )}

        {/* TAB 4: FESTIVAL OFFERS & COUPONS */}
        {activeTab === 'offers' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn">
            {discounts
              .filter((d) => d.isActive)
              .map((disc) => (
                <div
                  key={disc.id || disc.code}
                  className="bg-white rounded-2xl border border-[#ECDCCB] p-5 flex items-center justify-between gap-4 shadow-sm"
                >
                  <div className="space-y-1">
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#D81B60] bg-pink-50 px-2.5 py-0.5 rounded-full uppercase">
                      <Sparkles className="w-3 h-3" />
                      {disc.type === 'percentage' ? `${disc.value}% OFF` : `Rs. ${disc.value} OFF`}
                    </span>
                    <h4 className="font-serif font-bold text-base text-[#0B192C]">{disc.title}</h4>
                    <p className="text-xs text-slate-500">
                      Min order: Rs. {(disc.minOrder || 0).toLocaleString()} • Valid till {disc.endDate}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyCoupon(disc.code)}
                    className="flex items-center gap-1.5 bg-[#FAF3EC] hover:bg-pink-50 border border-[#ECDCCB] hover:border-[#D81B60] text-[#0B192C] px-3.5 py-2 rounded-xl font-mono font-bold text-xs flex-shrink-0"
                  >
                    {copiedCode === disc.code ? (
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Copy className="w-3.5 h-3.5 text-[#D81B60]" />
                    )}
                    <span>{disc.code}</span>
                  </button>
                </div>
              ))}
          </div>
        )}
      </main>

      <Footer />

      <CustomerOrderDetailsModal
        order={selectedOrder}
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
      />

      <QuickViewModal
        item={quickViewItem}
        isOpen={Boolean(quickViewItem)}
        onClose={() => setQuickViewItem(null)}
        onAddToCart={addToCart}
      />
    </div>
  );
};
