import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import {
  User,
  Lock,
  Mail,
  Phone,
  MapPin,
  Eye,
  EyeOff,
  ArrowRight,
  Sparkles,
  Store,
  Heart,
  Package,
  ShieldCheck,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

export const CustomerAuthPage = ({ defaultMode = 'login', onOpenCart }) => {
  const { loginCustomer, registerCustomer, cartItems, showToast } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState(
    location.pathname === '/register' ? 'register' : defaultMode
  );
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Registration fields
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [city, setCity] = useState('Kathmandu');
  const [address, setAddress] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const redirectTarget = location.state?.from?.pathname || '/account';
  const openCartAfterAuth = Boolean(location.state?.openCartAfterAuth);

  const fillDemoCustomer = () => {
    setMode('login');
    setIdentifier('pooja.shrestha@gmail.com');
    setPassword('customer123');
    setErrorMessage('');
    showToast('Demo customer credentials filled!');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      if (mode === 'login') {
        const res = await loginCustomer(identifier, password);
        if (res.success) {
          navigate(redirectTarget, {
            replace: true,
            state: openCartAfterAuth ? { openCart: true } : undefined,
          });
        } else {
          setErrorMessage(res.message);
        }
      } else {
        const res = await registerCustomer({
          name,
          phone,
          email,
          password,
          city,
          address,
        });
        if (res.success) {
          navigate(openCartAfterAuth ? redirectTarget : '/account', {
            replace: true,
            state: openCartAfterAuth ? { openCart: true } : undefined,
          });
        } else {
          setErrorMessage(res.message);
        }
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FCF9F6] text-slate-800 flex flex-col font-sans overflow-x-hidden">
      <Navbar cartCount={totalCartCount} onOpenCart={onOpenCart} />

      <main className="flex-1 flex items-center justify-center py-10 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left Side: Boutique Benefits Card */}
          <div className="lg:col-span-5 bg-gradient-to-br from-[#0B192C] via-[#132540] to-[#4A0E2E] text-white rounded-3xl p-6 sm:p-8 flex flex-col justify-between shadow-xl relative overflow-hidden">
            <div className="space-y-4 relative z-10">
              <span className="inline-flex items-center gap-1.5 bg-pink-500/20 border border-pink-400/30 text-pink-200 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Nepal Fashion KTM Member</span>
              </span>

              <h1 className="font-serif text-2xl sm:text-3xl font-bold leading-snug">
                Your Personal Fashion & Order Portal
              </h1>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                Sign in to track your Kathmandu deliveries in real time, view detailed tax receipts, save favorite garments, and unlock VIP Gold festival perks.
              </p>

              <div className="space-y-3 pt-3 text-xs">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0 text-pink-300">
                    <Package className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold block text-white">Live Order Tracking & Details</span>
                    <span className="text-slate-300">See every order status, items, coupon savings & print receipts.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0 text-pink-300">
                    <Heart className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold block text-white">Saved Wishlist & Quick Checkout</span>
                    <span className="text-slate-300">Save sarees & kurtis and autofill your Kathmandu delivery address.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center flex-shrink-0 text-pink-300">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="font-bold block text-white">Loyalty Tiers (Bronze → VIP Gold)</span>
                    <span className="text-slate-300">Past phone orders automatically link to your account!</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-white/10 flex items-center justify-between text-xs relative z-10">
              <span className="text-slate-300">Just browsing?</span>
              <Link
                to="/collection"
                className="inline-flex items-center gap-1.5 font-bold text-pink-300 hover:text-white transition-colors"
              >
                <Store className="w-3.5 h-3.5" />
                <span>Continue Shopping</span>
              </Link>
            </div>
          </div>

          {/* Right Side: Login / Register Form */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#ECDCCB] p-6 sm:p-8 shadow-lg flex flex-col justify-center space-y-5">
            
            {/* Mode Switcher */}
            <div className="flex bg-[#FAF3EC] p-1 rounded-2xl border border-[#ECDCCB]">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMessage('');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  mode === 'login'
                    ? 'bg-[#D81B60] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                Customer Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setErrorMessage('');
                }}
                className={`flex-1 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                  mode === 'register'
                    ? 'bg-[#D81B60] text-white shadow-sm'
                    : 'text-slate-600 hover:text-[#0B192C]'
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Quick Demo Helper */}
            {mode === 'login' && (
              <div className="bg-pink-50 border border-pink-200 rounded-2xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div>
                  <span className="font-bold text-[#D81B60] block text-[11px] uppercase tracking-wider">
                    Demo Customer Login:
                  </span>
                  <span className="font-mono text-slate-700 text-[11px]">
                    pooja.shrestha@gmail.com / customer123
                  </span>
                </div>
                <button
                  type="button"
                  onClick={fillDemoCustomer}
                  className="bg-[#D81B60] hover:bg-[#C2185B] text-white font-bold text-[10px] px-3 py-1.5 rounded-lg uppercase tracking-wider shadow-sm transition-all"
                >
                  Auto Fill
                </button>
              </div>
            )}

            {errorMessage && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-xl">
                {errorMessage}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {mode === 'login' ? (
                <>
                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                      Email or Mobile Phone *
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        required
                        value={identifier}
                        onChange={(e) => setIdentifier(e.target.value)}
                        placeholder="e.g. pooja.shrestha@gmail.com or +977 9841234567"
                        className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                      />
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Full Name *
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          placeholder="e.g. Sita Gurung"
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Mobile Number *
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="tel"
                          required
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          placeholder="+977 98XXXXXXXX"
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 font-mono focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                        Email Address
                      </label>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="you@example.com"
                          className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                        City
                      </label>
                      <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                        className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-white focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                      >
                        <option value="Kathmandu">Kathmandu</option>
                        <option value="Lalitpur">Lalitpur</option>
                        <option value="Bhaktapur">Bhaktapur</option>
                        <option value="Pokhara">Pokhara</option>
                        <option value="Other Nepal City">Other Nepal City</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                      Delivery Address
                    </label>
                    <div className="relative">
                      <MapPin className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Street / Tole / Ward No."
                        className="w-full pl-10 pr-3 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                      />
                    </div>
                  </div>
                </>
              )}

              {/* Password Field */}
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                  Password *
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 6 characters"
                    className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#D81B60]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 bg-[#D81B60] hover:bg-[#C2185B] disabled:opacity-60 text-white py-3 rounded-xl font-bold text-sm uppercase tracking-wider shadow-lg shadow-pink-600/20 transition-all"
              >
                <span>
                  {isSubmitting
                    ? 'Please wait...'
                    : mode === 'login'
                    ? 'Sign In to My Account'
                    : 'Create Account & Continue'}
                </span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};
