import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ArrowRight, ShoppingBag } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatBDT } from '../utils/format';
import ProductImage from '../components/ProductImage';

export default function CartPage() {
  const { cart, cartSubtotal, updateCartQty, removeFromCart, clearCart, t } = useApp();

  if (cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <div className="w-20 h-20 rounded-3xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto">
          <ShoppingBag className="w-10 h-10 text-slate-400" />
        </div>
        <h1 className="text-2xl font-extrabold">{t('Your Shopping Cart is Empty')}</h1>
        <p className="text-sm text-slate-500">{t('Add laptops, GPUs, monitors, or a custom PC build to get started.')}</p>
        <div className="flex justify-center gap-3">
          <Link to="/products" className="px-6 py-3 rounded-xl bg-[#EF4A23] text-white font-bold text-sm">
            {t('Explore Store')}
          </Link>
          <Link to="/pc-builder" className="px-6 py-3 rounded-xl bg-[#081621] text-white font-bold text-sm">
            {t('Launch PC Builder')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-extrabold">{t('Shopping Cart')} ({cart.reduce((s, i) => s + i.quantity, 0)} {t('Items')})</h1>
        <button
          onClick={clearCart}
          className="text-xs font-bold text-rose-500 hover:underline cursor-pointer"
        >
          {t('Clear Cart')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 divide-y divide-slate-100 dark:divide-slate-800 overflow-hidden">
          {cart.map((item) => (
            <div key={item.slug} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4">
              <Link to={`/product/${item.slug}`} className="w-24 h-24 rounded-2xl overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700">
                <ProductImage src={item.image} alt={item.name} className="w-full h-full object-cover" />
              </Link>
              <div className="flex-1 min-w-0">
                <Link to={`/product/${item.slug}`} className="font-bold text-sm hover:text-[#EF4A23]">
                  {item.name}
                </Link>
                <div className="text-xs text-slate-500 mt-1">{t('Unit Price')}: {formatBDT(item.price)}</div>
              </div>
              <div className="flex items-center justify-between sm:justify-end gap-4">
                <div className="inline-flex items-center rounded-xl border border-slate-300 dark:border-slate-700">
                  <button onClick={() => updateCartQty(item.slug, item.quantity - 1)} className="p-2 cursor-pointer">
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="px-3 text-sm font-bold">{item.quantity}</span>
                  <button onClick={() => updateCartQty(item.slug, item.quantity + 1)} className="p-2 cursor-pointer">
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
                <div className="font-extrabold text-[#EF4A23] min-w-[90px] text-right">
                  {formatBDT(item.price * item.quantity)}
                </div>
                <button
                  onClick={() => removeFromCart(item.slug)}
                  className="p-2 text-slate-400 hover:text-rose-500 cursor-pointer"
                  aria-label="Remove"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 h-fit space-y-4">
          <h2 className="font-extrabold text-base">{t('Order Summary')}</h2>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">{t('Subtotal')}</span>
              <span className="font-bold">{formatBDT(cartSubtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">{t('Estimated Delivery')}</span>
              <span className="font-semibold">From ৳0 – ৳120</span>
            </div>
          </div>
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
            <span className="font-extrabold">{t('Total')}</span>
            <span className="text-xl font-extrabold text-[#EF4A23]">{formatBDT(cartSubtotal)}</span>
          </div>
          <Link
            to="/checkout"
            className="w-full py-3 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition"
          >
            {t('Proceed to Checkout')} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
