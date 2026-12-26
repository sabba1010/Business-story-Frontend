import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { User, LogOut, Package, Cpu, Heart, ShieldCheck, Save, Trash2, Star } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../api/client';
import { formatBDT } from '../utils/format';

export default function AccountPage() {
  const { user, setUser, login, register, logout, toggleWishlist, showToast } = useApp();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [profileForm, setProfileForm] = useState({ name: '', phone: '', address: '', city: 'Dhaka' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [tab, setTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [builds, setBuilds] = useState([]);

  useEffect(() => {
    if (!user) return;
    setProfileForm({
      name: user.name || '',
      phone: user.phone || '',
      address: user.address || '',
      city: user.city || 'Dhaka',
    });
    api.get('/orders/my').then((res) => setOrders(res.data.orders || [])).catch(() => {});
    api.get('/pc-builds/my/list').then((res) => setBuilds(res.data.builds || [])).catch(() => {});
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    try {
      const res = await api.put('/auth/profile', profileForm);
      const updated = { ...user, ...res.data.user };
      setUser(updated);
      localStorage.setItem('tp_user', JSON.stringify(updated));
      showToast('Profile updated successfully!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        const loggedUser = await login(form.email, form.password);
        if (loggedUser.role === 'admin') navigate('/admin');
      } else {
        await register(form);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Authentication failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const quickDemoLogin = async (email, password) => {
    setSubmitting(true);
    try {
      const loggedUser = await login(email, password);
      if (loggedUser.role === 'admin') navigate('/admin');
    } catch (err) {
      showToast(err.response?.data?.message || 'Demo login failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-7 border border-slate-200 dark:border-slate-800 shadow-xl space-y-5">
          <div className="flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {['login', 'register'].map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                className={`flex-1 py-2 rounded-lg text-xs font-extrabold uppercase transition cursor-pointer ${
                  mode === m ? 'bg-[#EF4A23] text-white shadow-sm' : 'text-slate-500'
                }`}
              >
                {m === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            ))}
          </div>

          <form onSubmit={handleAuth} className="space-y-3.5">
            {mode === 'register' && (
              <>
                <input
                  required
                  placeholder="Full Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
                />
                <input
                  placeholder="Mobile Number (017XX-XXXXXX)"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
                />
              </>
            )}
            <input
              type="email"
              required
              placeholder="Email Address"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
            />
            <input
              type="password"
              required
              minLength={6}
              placeholder="Password (min 6 chars)"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
            />
            <button
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white font-extrabold text-sm shadow-lg shadow-orange-500/25 transition cursor-pointer"
            >
              {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In to Business Story BD' : 'Create Account'}
            </button>
          </form>

          {/* 1-Click Demo Credentials for Testing */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <div className="text-[11px] font-bold text-slate-400 uppercase text-center">
              Quick Demo Access (1-Click)
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => quickDemoLogin('demo@techpulse.com.bd', 'user123')}
                className="py-2 px-3 rounded-xl bg-slate-100 dark:bg-slate-800 hover:border-[#F05A28] border border-transparent text-xs font-bold cursor-pointer"
              >
                👤 Demo Customer
              </button>
              <button
                onClick={() => quickDemoLogin('admin@businessstorybd.com', 'admin123')}
                className="py-2 px-3 rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-xs font-bold cursor-pointer"
              >
                🛡️ Admin Panel
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      <div className="bg-[#081621] text-white rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-[#EF4A23] flex items-center justify-center text-xl font-extrabold">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-extrabold">{user.name}</h1>
            <p className="text-xs text-slate-300">{user.email} • {user.phone || 'Bangladesh'}</p>
          </div>
        </div>
        <div className="flex items-center gap-2.5">
          {user.role === 'admin' && (
            <Link
              to="/admin"
              className="px-4 py-2 rounded-xl bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5"
            >
              <ShieldCheck className="w-4 h-4" /> Open Admin Dashboard
            </Link>
          )}
          <button
            onClick={logout}
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-rose-500/25 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'orders', label: `My Orders (${orders.length})`, icon: Package },
          { id: 'builds', label: `Saved PC Builds (${builds.length})`, icon: Cpu },
          { id: 'wishlist', label: `Wishlist (${user.wishlist?.length || 0})`, icon: Heart },
          { id: 'profile', label: 'Edit Profile', icon: User },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold flex items-center gap-2 cursor-pointer ${
              tab === t.id
                ? 'bg-[#EF4A23] text-white'
                : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            }`}
          >
            <t.icon className="w-4 h-4" /> {t.label}
          </button>
        ))}
      </div>

      {tab === 'orders' && (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
              No orders placed yet.
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord._id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <div className="font-extrabold text-[#E8502A]">{ord.orderNumber}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {ord.items.length} item(s) • {new Date(ord.createdAt).toLocaleDateString()} • {ord.paymentMethod}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-bold">
                      {ord.status}
                    </span>
                    <div className="font-extrabold">{formatBDT(ord.total)}</div>
                    <Link
                      to={`/track-order?id=${ord.orderNumber}`}
                      className="px-3.5 py-1.5 rounded-xl bg-[#0B1220] text-white text-xs font-bold"
                    >
                      Track
                    </Link>
                  </div>
                </div>

                {ord.status !== 'Cancelled' && ord.items?.length > 0 && (
                  <div className="pt-3 border-t border-slate-100 dark:border-white/[0.06] space-y-2">
                    {ord.items.map((item, idx) => (
                      <div key={idx} className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <Link
                          to={`/product/${item.slug}`}
                          className="font-medium text-slate-700 dark:text-slate-200 hover:text-[#E8502A] truncate"
                        >
                          {item.name} × {item.quantity}
                        </Link>
                        {item.slug && (
                          <Link
                            to={`/product/${item.slug}?tab=reviews`}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-500/10 hover:bg-amber-500 hover:text-white text-amber-700 dark:text-amber-300 text-[11px] font-bold transition shrink-0"
                          >
                            <Star className="w-3 h-3" /> Write Review
                          </Link>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'builds' && (
        <div className="space-y-3">
          {builds.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center border border-slate-200 dark:border-slate-800 space-y-3">
              <p className="text-sm text-slate-500">No saved PC builds yet.</p>
              <Link to="/pc-builder" className="inline-block px-5 py-2 rounded-xl bg-[#EF4A23] text-white text-xs font-bold">
                Open PC Builder
              </Link>
            </div>
          ) : (
            builds.map((b) => (
              <div
                key={b._id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4"
              >
                <div>
                  <div className="font-extrabold">{b.name}</div>
                  <div className="text-xs text-slate-500">
                    Code: <strong>{b.shareCode}</strong> • Est. {b.estimatedWattage}W
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="font-extrabold text-[#EF4A23]">{formatBDT(b.totalPrice)}</div>
                  <Link
                    to={`/pc-builder?build=${b.shareCode}`}
                    className="px-4 py-2 rounded-xl bg-[#081621] text-white text-xs font-bold"
                  >
                    Load in Builder
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {tab === 'wishlist' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {(!user.wishlist || user.wishlist.length === 0) ? (
            <div className="col-span-full bg-white dark:bg-slate-900 rounded-2xl p-10 text-center border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
              Your wishlist is empty. Click the heart icon on any product to save it!
            </div>
          ) : (
            user.wishlist.map((prod) => {
              const prodObj = typeof prod === 'object' ? prod : { _id: prod };
              return (
                <div
                  key={prodObj._id}
                  className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#EF4A23] flex items-center justify-between gap-3"
                >
                  <Link
                    to={prodObj.slug ? `/product/${prodObj.slug}` : '/products'}
                    className="min-w-0 flex-1"
                  >
                    <div className="font-bold text-sm truncate hover:text-[#EF4A23]">
                      {prodObj.name || 'Saved Item'}
                    </div>
                    {prodObj.price !== undefined && (
                      <div className="text-sm font-extrabold text-[#EF4A23] mt-1">
                        {formatBDT(prodObj.price)}
                      </div>
                    )}
                  </Link>
                  <button
                    onClick={async () => {
                      await toggleWishlist(prodObj);
                      setUser((u) => ({
                        ...u,
                        wishlist: (u.wishlist || []).filter((w) => (typeof w === 'string' ? w : w._id) !== prodObj._id),
                      }));
                    }}
                    className="p-2 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer shrink-0"
                    title="Remove from Wishlist"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 max-w-xl space-y-4"
        >
          <h2 className="font-extrabold text-base">Update Account &amp; Delivery Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold mb-1">Full Name</label>
              <input
                required
                value={profileForm.name}
                onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">Mobile Number</label>
              <input
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="017XX-XXXXXX"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">City / District</label>
            <input
              value={profileForm.city}
              onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
            />
          </div>
          <div>
            <label className="block text-xs font-bold mb-1">Default Shipping Address</label>
            <textarea
              rows={2}
              value={profileForm.address}
              onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
            />
          </div>
          <button
            type="submit"
            disabled={savingProfile}
            className="px-6 py-2.5 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white font-bold text-sm flex items-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {savingProfile ? 'Saving...' : 'Save Profile'}
          </button>
        </form>
      )}
    </div>
  );
}
