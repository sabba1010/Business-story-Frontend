import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Tag, Truck, CreditCard, ShieldCheck, PackageSearch } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../api/client';
import { formatBDT } from '../utils/format';

const CITIES = ['Dhaka', 'Chattogram', 'Sylhet', 'Khulna', 'Rajshahi', 'Rangpur', 'Barishal', 'Mymensingh'];
const FALLBACK_BRANCHES = [
  'Multiplan Branch — Elephant Road (Flagship)',
  'IDB Bhaban Branch — Agargaon',
  'Banani Experience Zone',
];

export default function CheckoutPage() {
  const { cart, cartSubtotal, clearCart, user, showToast, t } = useApp();
  const [branchNames, setBranchNames] = useState(FALLBACK_BRANCHES);
  const [availableCoupons, setAvailableCoupons] = useState([]);

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    email: user?.email || '',
    address: user?.address || '',
    city: user?.city || 'Dhaka',
    deliveryZone: 'inside_dhaka',
    pickupBranch: FALLBACK_BRANCHES[0],
  });

  useEffect(() => {
    api
      .get('/store/branches')
      .then((res) => {
        const list = (res.data.branches || []).map((b) => `${b.name} (${b.city})`);
        if (list.length > 0) {
          setBranchNames(list);
          setForm((f) => ({ ...f, pickupBranch: list[0] }));
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    api
      .get('/store/offers')
      .then((res) => setAvailableCoupons(res.data.offers || []))
      .catch((err) => {
        showToast(err.response?.data?.message || 'Failed to load active coupons', 'error');
      });
  }, [showToast]);

  const [paymentMethod, setPaymentMethod] = useState('COD');
  const [transactionId, setTransactionId] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [placedOrder, setPlacedOrder] = useState(null);

  const deliveryFee =
    form.deliveryZone === 'store_pickup' ? 0 : form.deliveryZone === 'outside_dhaka' ? 120 : 60;
  const discount = appliedCoupon?.freeShipping ? deliveryFee : appliedCoupon?.discount || 0;
  const grandTotal = Math.max(0, cartSubtotal + deliveryFee - discount);

  const handleApplyCoupon = async (codeToApply = couponInput) => {
    const code = codeToApply.trim();
    if (!code) return;
    setCouponInput(code);
    setAppliedCoupon(null);
    try {
      const res = await api.post('/orders/validate-coupon', {
        code,
        subtotal: cartSubtotal,
        deliveryFee,
      });
      setAppliedCoupon(res.data);
      showToast(res.data.message);
    } catch (err) {
      setAppliedCoupon(null);
      showToast(err.response?.data?.message || 'Invalid coupon code', 'error');
    }
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;
    setSubmitting(true);
    try {
      const res = await api.post('/orders', {
        customer: form,
        items: cart,
        couponCode: appliedCoupon?.coupon?.code || '',
        paymentMethod,
        transactionId,
      });
      setPlacedOrder(res.data.order);
      clearCart();
      showToast(`${t('Order')} ${res.data.order.orderNumber} ${t('placed successfully!')}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Checkout failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (placedOrder) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 text-center space-y-5 shadow-xl">
          <div className="w-16 h-16 rounded-full bg-emerald-500/15 text-emerald-500 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h1 className="text-2xl font-extrabold">{t('Order Confirmed!')}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {t('Thank you,')} <strong>{placedOrder.customer.name}</strong>! {t('Your Business Story BD order is locked in and being prepared.')}
          </p>
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 inline-block">
            <div className="text-xs text-slate-500 uppercase font-bold">{t('Order Tracking ID')}</div>
            <div className="text-2xl font-extrabold text-[#EF4A23] tracking-wider mt-0.5">
              {placedOrder.orderNumber}
            </div>
          </div>
          <div className="text-sm space-y-1">
            <div>{t('Total Payable:')} <strong>{formatBDT(placedOrder.total)}</strong></div>
            <div>{t('Payment Method:')} <strong>{placedOrder.paymentMethod}</strong> ({t(placedOrder.paymentStatus)})</div>
          </div>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link
              to={`/track-order?id=${placedOrder.orderNumber}`}
              className="px-6 py-3 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white font-bold text-sm flex items-center gap-2"
            >
              <PackageSearch className="w-4 h-4" /> {t('Track Order Live')}
            </Link>
            <Link
              to="/products"
              className="px-6 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm"
            >
              {t('Continue Shopping')}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-3">
        <h1 className="text-xl font-extrabold">{t('Your cart is empty')}</h1>
        <Link to="/products" className="text-[#EF4A23] font-bold hover:underline">
          ← {t('Browse Business Story BD Catalog')}
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handlePlaceOrder} className="max-w-7xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-extrabold mb-6">{t('Express Checkout — Bangladesh')}</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Customer, Delivery, Payment */}
        <div className="lg:col-span-7 space-y-5">
          {/* Customer Information */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#EF4A23] text-white text-xs flex items-center justify-center">1</span>
              {t('Customer Information')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <input
                required
                placeholder={t('Full Name *')}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
              />
              <input
                required
                placeholder={t('Mobile Number (017XX-XXXXXX) *')}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
              />
              <input
                type="email"
                placeholder={t('Email Address (Optional)')}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
              />
              <select
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
              >
                {CITIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <textarea
              required
              rows={2}
              placeholder={t('Full Street Address (House, Road, Area) *')}
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
            />
          </div>

          {/* Delivery Method */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#EF4A23] text-white text-xs flex items-center justify-center">2</span>
              {t('Delivery Method')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {[
                { id: 'inside_dhaka', title: t('Inside Dhaka'), desc: t('Same/Next Day'), fee: '৳60' },
                { id: 'outside_dhaka', title: t('Outside Dhaka'), desc: t('24–48h Courier'), fee: '৳120' },
                { id: 'store_pickup', title: t('Store Pickup'), desc: `${branchNames.length} ${t('BD Branches')}`, fee: t('FREE') },
              ].map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setForm({ ...form, deliveryZone: opt.id })}
                  className={`p-3.5 rounded-2xl border-2 text-left transition cursor-pointer ${
                    form.deliveryZone === opt.id
                      ? 'border-[#EF4A23] bg-orange-50/60 dark:bg-orange-500/10'
                      : 'border-slate-200 dark:border-slate-800 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <Truck className="w-4 h-4 text-[#EF4A23]" />
                    <span className="text-xs font-extrabold text-[#EF4A23]">{opt.fee}</span>
                  </div>
                      <div className="font-bold text-sm mt-2">{opt.title}</div>
                      <div className="text-[11px] text-slate-500">{opt.desc}</div>
                </button>
              ))}
            </div>

            {form.deliveryZone === 'store_pickup' && (
              <select
                value={form.pickupBranch}
                onChange={(e) => setForm({ ...form, pickupBranch: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm"
              >
                {branchNames.map((b) => (
                  <option key={b} value={b}>{b}</option>
                ))}
              </select>
            )}
          </div>

          {/* Payment Method */}
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4">
            <h2 className="font-extrabold text-base flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-[#EF4A23] text-white text-xs flex items-center justify-center">3</span>
              {t('Payment Method')}
            </h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { id: 'COD', label: t('Cash on Delivery') },
                { id: 'bKash', label: t('bKash Payment') },
                { id: 'Nagad', label: t('Nagad Payment') },
                { id: 'Card', label: t('Card / 0% EMI') },
              ].map((m) => (
                <button
                  type="button"
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id)}
                  className={`p-3 rounded-2xl border-2 text-center text-xs font-extrabold transition cursor-pointer ${
                    paymentMethod === m.id
                      ? 'border-[#EF4A23] bg-orange-50/60 dark:bg-orange-500/10 text-[#EF4A23]'
                      : 'border-slate-200 dark:border-slate-800'
                  }`}
                >
                  <CreditCard className="w-4 h-4 mx-auto mb-1" />
                  {m.label}
                </button>
              ))}
            </div>

            {(paymentMethod === 'bKash' || paymentMethod === 'Nagad') && (
              <div className="p-4 rounded-2xl bg-pink-500/10 border border-pink-500/25 space-y-2 text-xs">
                <div>
                  Send payment to Merchant Number: <strong>01700-112233</strong> ({paymentMethod} Merchant) &amp; enter your Transaction ID below:
                </div>
                <input
                  type="text"
                  placeholder={`${paymentMethod} TrxID (e.g. BKS849201TP)`}
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-sm outline-none focus:border-[#EF4A23]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Summary + Coupons */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 space-y-4 sticky top-28">
            <h2 className="font-extrabold text-base">{t('Order Summary')} ({cart.length} {t('items')})</h2>
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-60 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.slug} className="py-2.5 flex justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold truncate">{item.name}</div>
                    <div className="text-slate-500">{t('Qty')}: {item.quantity}</div>
                  </div>
                  <div className="font-bold shrink-0">{formatBDT(item.price * item.quantity)}</div>
                </div>
              ))}
            </div>

            {/* Promo Code Box */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2">
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <Tag className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => {
                      setCouponInput(e.target.value);
                      setAppliedCoupon(null);
                    }}
                    placeholder={t('Enter an active coupon code')}
                    className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs uppercase outline-none focus:border-[#EF4A23]"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleApplyCoupon}
                  className="px-4 py-2 rounded-xl bg-[#081621] hover:bg-[#EF4A23] text-white text-xs font-bold cursor-pointer transition"
                >
                  {t('Apply')}
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5 text-[10px]">
                {availableCoupons.length > 0 ? (
                  availableCoupons.map((offer) => (
                    <button
                      type="button"
                      key={offer.id}
                      onClick={() => handleApplyCoupon(offer.couponCode)}
                      className="px-2 py-1 rounded bg-orange-500/10 text-[#EF4A23] font-bold cursor-pointer"
                    >
                      {offer.couponCode}
                    </button>
                  ))
                ) : (
                  <span className="text-slate-500">{t('No active coupon codes right now.')}</span>
                )}
              </div>
            </div>

            {/* Totals */}
            <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">{t('Subtotal')}</span>
                <span className="font-bold">{formatBDT(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">{t('Delivery Charge')}</span>
                <span className="font-bold">{deliveryFee === 0 ? t('FREE') : formatBDT(deliveryFee)}</span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                  <span>{t('Promo Discount')} ({appliedCoupon.coupon.code})</span>
                  <span>-{formatBDT(discount)}</span>
                </div>
              )}
              <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
                <span className="font-extrabold text-base">{t('Total Payable')}</span>
                <span className="text-2xl font-extrabold text-[#EF4A23]">{formatBDT(grandTotal)}</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white font-extrabold text-sm shadow-lg shadow-orange-500/25 transition cursor-pointer disabled:opacity-60"
            >
              {submitting ? t('Confirming Order...') : `${t('Confirm Order')} • ${formatBDT(grandTotal)}`}
            </button>
            <div className="flex items-center justify-center gap-1.5 text-[11px] text-slate-400">
              <ShieldCheck className="w-4 h-4 text-emerald-500" />
              {t('100% Authentic Sealed Gear with Official Warranty')}
            </div>
          </div>
        </div>
      </div>
    </form>
  );
}
