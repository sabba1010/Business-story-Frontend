import { Link } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag, ArrowRight, Truck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatBDT } from '../utils/format';
import ProductImage from './ProductImage';

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, cartSubtotal, updateCartQty, removeFromCart, t } = useApp();

  if (!cartOpen) return null;

  const freeShipGoal = 15000;
  const remaining = Math.max(0, freeShipGoal - cartSubtotal);
  const progress = Math.min(100, (cartSubtotal / freeShipGoal) * 100);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs"
        onClick={() => setCartOpen(false)}
      />
      <aside className="relative z-10 w-full max-w-md bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col animate-slide-in-right border-l border-slate-200 dark:border-slate-800">
        {/* Header */}
        <div className="px-5 py-4 bg-[#081621] text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#EF4A23]" />
            <h2 className="font-bold text-base">{t('Your Shopping Cart')}</h2>
            <span className="text-xs px-2 py-0.5 rounded-full bg-[#EF4A23] text-white font-semibold">
              {cart.reduce((s, i) => s + i.quantity, 0)}
            </span>
          </div>
          <button
            onClick={() => setCartOpen(false)}
            className="p-1.5 rounded-lg hover:bg-white/10 transition cursor-pointer"
            aria-label={t('Close cart')}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Free delivery hint */}
        {cart.length > 0 && (
          <div className="px-5 py-3 bg-orange-50 dark:bg-orange-500/10 border-b border-orange-100 dark:border-orange-500/20">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-200 mb-1.5">
              <Truck className="w-4 h-4 text-[#EF4A23] shrink-0" />
              {remaining > 0 ? (
                <span>
                  Use code <strong className="text-[#EF4A23]">FREESHIP</strong> at checkout or add{' '}
                  <strong>{formatBDT(remaining)}</strong> for VIP priority shipping!
                </span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                  {t('You unlocked VIP Priority Express Packaging!')}
                </span>
              )}
            </div>
            <div className="h-1.5 bg-slate-200 dark:bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#EF4A23] to-amber-500 transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        )}

        {/* Items */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-4">
                <ShoppingBag className="w-8 h-8 text-slate-400" />
              </div>
              <h3 className="font-bold text-slate-800 dark:text-white mb-1">{t('Your cart is empty')}</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-5">
                {t('Explore laptops, RTX GPUs, or build a custom PC!')}
              </p>
              <Link
                to="/products"
                onClick={() => setCartOpen(false)}
                className="px-5 py-2.5 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white font-semibold text-sm transition"
              >
                {t('Start Shopping')}
              </Link>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.slug}
                className="flex gap-3.5 p-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40"
              >
                <Link
                  to={`/product/${item.slug}`}
                  onClick={() => setCartOpen(false)}
                  className="w-20 h-20 rounded-lg overflow-hidden bg-white dark:bg-slate-800 shrink-0 border border-slate-200 dark:border-slate-700"
                >
                  <ProductImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </Link>
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/product/${item.slug}`}
                    onClick={() => setCartOpen(false)}
                    className="text-sm font-semibold text-slate-900 dark:text-slate-100 hover:text-[#EF4A23] line-clamp-2 leading-snug"
                  >
                    {item.name}
                  </Link>
                  <div className="text-sm font-bold text-[#EF4A23] mt-1">{formatBDT(item.price)}</div>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900">
                      <button
                        onClick={() => updateCartQty(item.slug, item.quantity - 1)}
                        className="p-1.5 hover:text-[#EF4A23] cursor-pointer"
                        aria-label={t('Decrease quantity')}
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateCartQty(item.slug, item.quantity + 1)}
                        className="p-1.5 hover:text-[#EF4A23] cursor-pointer"
                        aria-label={t('Increase quantity')}
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeFromCart(item.slug)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 transition cursor-pointer"
                      aria-label={t('Remove item')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cart.length > 0 && (
          <div className="p-5 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-500 dark:text-slate-400">{t('Subtotal')}</span>
              <span className="text-lg font-extrabold text-slate-900 dark:text-white">
                {formatBDT(cartSubtotal)}
              </span>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {t('Delivery charge & promo codes')} (<strong>PCBUILD1000</strong>, <strong>WELCOME500</strong>) {t('applied at checkout.')}
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <Link
                to="/cart"
                onClick={() => setCartOpen(false)}
                className="py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 text-center text-sm font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                {t('View Cart')}
              </Link>
              <Link
                to="/checkout"
                onClick={() => setCartOpen(false)}
                className="py-2.5 px-4 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white text-center text-sm font-bold flex items-center justify-center gap-1.5 transition shadow-lg shadow-orange-500/20"
              >
                {t('Checkout')} <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
