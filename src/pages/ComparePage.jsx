import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { GitCompare, X, ShoppingCart, Search, Plus, Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../api/client';
import { formatBDT } from '../utils/format';
import ProductImage from '../components/ProductImage';
import SEO from '../components/SEO';

export default function ComparePage() {
  const { compareList, addToCompare, removeFromCompare, clearCompare, addToCart, t } = useApp();
  const [highlightDiff, setHighlightDiff] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [results, setResults] = useState([]);

  useEffect(() => {
    if (searchQuery.trim().length < 2) {
      setResults([]);
      return;
    }
    const t = setTimeout(() => {
      api
        .get(`/products?search=${encodeURIComponent(searchQuery.trim())}&limit=5`)
        .then((res) => setResults(res.data.products || []))
        .catch(() => {});
    }, 200);
    return () => clearTimeout(t);
  }, [searchQuery]);

  const rows = [
    { label: 'Brand', get: (p) => p.brand },
    { label: 'Category', get: (p) => `${p.category} / ${p.subCategory || '-'}` },
    { label: 'Cash Price', get: (p) => formatBDT(p.price), bold: true },
    { label: 'Regular Price', get: (p) => formatBDT(p.regularPrice) },
    { label: 'Availability', get: (p) => p.status },
    { label: 'Rating', get: (p) => `${p.rating || 4.8} / 5 (${p.reviewCount || 0})` },
    { label: 'Warranty', get: (p) => p.warranty },
    { label: 'Key Highlights', get: (p) => (p.keyFeatures || []).join(' • ') },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <SEO
        title="Compare Products Side-by-Side | Business Story BD"
        description="Compare computer parts, laptops, monitors, and tech specs side-by-side in Bangladesh at Business Story BD (businessstorybd.com)."
      />
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold flex items-center gap-2">
            <GitCompare className="w-6 h-6 text-[#EF4A23]" />
            {t('Product Comparison')} ({compareList.length}/4)
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            {t('Compare specs, prices, and warranties side-by-side before you buy')}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {compareList.length > 1 && (
            <label className="flex items-center gap-2 text-xs font-bold cursor-pointer bg-white dark:bg-slate-900 px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800">
              <input
                type="checkbox"
                checked={highlightDiff}
                onChange={(e) => setHighlightDiff(e.target.checked)}
                className="accent-[#EF4A23] w-4 h-4"
              />
              {t('Highlight Differences')}
            </label>
          )}
          {compareList.length > 0 && (
            <button
              onClick={clearCompare}
              className="px-3.5 py-2 rounded-xl border border-rose-300 dark:border-rose-500/40 text-rose-600 dark:text-rose-400 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" /> {t('Clear All')}
            </button>
          )}
        </div>
      </div>

      {/* Add Product Search Bar */}
      {compareList.length < 4 && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 relative max-w-xl">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('Search & add a product to compare (e.g. RTX 4070, MacBook, LG)...')}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-sm outline-none focus:border-[#EF4A23]"
            />
          </div>
          {results.length > 0 && (
            <div className="mt-2 divide-y divide-slate-100 dark:divide-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
              {results.map((prod) => (
                <button
                  key={prod._id}
                  onClick={() => {
                    addToCompare(prod);
                    setSearchQuery('');
                    setResults([]);
                  }}
                  className="w-full p-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800 text-left cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <ProductImage src={prod.images?.[0]} alt={prod.name} className="w-10 h-10 rounded-lg object-cover" />
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{prod.name}</div>
                      <div className="text-[11px] text-[#EF4A23] font-bold">{formatBDT(prod.price)}</div>
                    </div>
                  </div>
                  <Plus className="w-4 h-4 text-[#EF4A23] shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Comparison Table */}
      {compareList.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-14 text-center border border-slate-200 dark:border-slate-800">
          <GitCompare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
          <h2 className="font-extrabold text-lg mb-1">{t('No Products Selected Yet')}</h2>
          <p className="text-sm text-slate-500 mb-5">
            {t('Search above or click the Compare icon on any product card in our store.')}
          </p>
          <Link
            to="/products"
            className="inline-block px-6 py-2.5 rounded-xl bg-[#EF4A23] text-white text-sm font-bold"
          >
            {t('Browse Products')}
          </Link>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-xs">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800">
                <th className="p-5 w-44 text-xs font-extrabold uppercase text-slate-400 align-top">
                  {t('Specification')}
                </th>
                {compareList.map((prod) => (
                  <th key={prod.slug} className="p-5 align-top border-l border-slate-100 dark:border-slate-800">
                    <div className="relative">
                      <button
                        onClick={() => removeFromCompare(prod.slug)}
                        className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-rose-500 hover:text-white flex items-center justify-center cursor-pointer transition"
                        aria-label={t('Remove')}
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <Link to={`/product/${prod.slug}`} className="block w-full aspect-[4/3] rounded-xl overflow-hidden mb-3">
                        <ProductImage src={prod.images?.[0]} alt={prod.name} className="w-full h-full object-cover" />
                      </Link>
                      <Link to={`/product/${prod.slug}`} className="text-sm font-bold hover:text-[#EF4A23] line-clamp-2">
                        {prod.name}
                      </Link>
                      <div className="text-lg font-extrabold text-[#EF4A23] mt-2">{formatBDT(prod.price)}</div>
                      <button
                        onClick={() => addToCart(prod)}
                        className="mt-3 w-full py-2 rounded-xl bg-[#081621] hover:bg-[#EF4A23] dark:bg-[#EF4A23] text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" /> {t('Buy Now')}
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
              {rows.map((row) => {
                const values = compareList.map((p) => row.get(p));
                const allSame = values.every((v) => v === values[0]);
                return (
                  <tr
                    key={row.label}
                    className={
                      highlightDiff && !allSame
                        ? 'bg-orange-50/70 dark:bg-orange-500/10'
                        : ''
                    }
                  >
                    <td className="p-4 font-bold text-slate-500 dark:text-slate-400">{row.label}</td>
                    {compareList.map((prod, idx) => (
                      <td
                        key={prod.slug}
                        className={`p-4 border-l border-slate-100 dark:border-slate-800 leading-relaxed ${
                          row.bold ? 'font-extrabold text-[#EF4A23] text-sm' : 'font-medium text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {values[idx]}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
