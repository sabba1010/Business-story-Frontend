import { useState, useMemo } from 'react';
import {
  Search,
  Plus,
  Pencil,
  Trash2,
  Download,
  Flame,
  Star,
  Minus,
} from 'lucide-react';
import { formatBDT, getStatusBadgeClass } from '../../utils/format';
import { useApp } from '../../context/AppContext';
import ProductImage from '../ProductImage';

export default function AdminProductsTab({
  products,
  onAddNew,
  onEdit,
  onDelete,
  onQuickPatch,
  onExportCsv,
}) {
  const { t } = useApp();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [quickFilter, setQuickFilter] = useState('All');

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(products.map((p) => p.category)))],
    [products]
  );

  const filtered = useMemo(() => {
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category !== categoryFilter) return false;
      if (quickFilter === 'Low Stock' && (p.stock || 0) > 8) return false;
      if (quickFilter === 'Out of Stock' && (p.stock || 0) > 0 && p.status !== 'Out of Stock') return false;
      if (quickFilter === 'Featured' && !p.featured) return false;
      if (quickFilter === 'Flash Deal' && !p.flashDeal) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          p.name.toLowerCase().includes(q) ||
          (p.sku || '').toLowerCase().includes(q) ||
          (p.brand || '').toLowerCase().includes(q) ||
          (p.subCategory || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [products, search, categoryFilter, quickFilter]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('Search product name, SKU, or brand...')}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:border-[#EF4A23]"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category === 'All' ? t('All Categories') : category}
              </option>
            ))}
          </select>

          <select
            value={quickFilter}
            onChange={(e) => setQuickFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
          >
            {['All', 'Low Stock', 'Out of Stock', 'Featured', 'Flash Deal'].map((filter) => (
              <option key={filter} value={filter}>
                {filter === 'All' ? t('All Inventory') : t(filter)}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => onExportCsv(filtered)}
            className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-[#EF4A23] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> {t('Export CSV')}
          </button>
          <button
            onClick={onAddNew}
            className="px-4 py-2 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer shadow-md shadow-orange-500/20"
          >
            <Plus className="w-4 h-4" /> {t('Add product')}
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-xs">
        <table className="w-full min-w-[920px] text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase">
            <tr>
              <th className="p-3.5">{t('Product & SKU')}</th>
              <th className="p-3.5">{t('Category / Slot')}</th>
              <th className="p-3.5">{t('Current / Regular price')}</th>
              <th className="p-3.5">{t('Stock')}</th>
              <th className="p-3.5">{t('Status')}</th>
              <th className="p-3.5 text-center">{t('SEO')}</th>
              <th className="p-3.5 text-center">{t('Store display')}</th>
              <th className="p-3.5 text-right">{t('Actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((p) => (
              <tr key={p._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition">
                <td className="p-3.5">
                  <div className="flex items-center gap-3 max-w-xs">
                    <div className="w-11 h-11 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
                      <ProductImage src={p.images?.[0]} alt={p.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="min-w-0">
                      <div className="font-bold text-slate-900 dark:text-white truncate">{p.name}</div>
                      <div className="text-[11px] text-slate-400">
                        {p.sku} • {p.brand}
                      </div>
                    </div>
                  </div>
                </td>
                <td className="p-3.5">
                  <div className="font-semibold">{p.category}</div>
                  <div className="text-[11px] text-slate-400">
                    {p.subCategory || '-'} {p.pcBuilderSlot ? `• [${p.pcBuilderSlot.toUpperCase()}]` : ''}
                  </div>
                </td>
                <td className="p-3.5">
                  <div className="font-extrabold text-[#EF4A23]">{formatBDT(p.price)}</div>
                  {p.regularPrice > p.price && (
                    <div className="text-[11px] text-slate-400 line-through">{formatBDT(p.regularPrice)}</div>
                  )}
                </td>
                <td className="p-3.5">
                  <div className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-1 py-0.5">
                    <button
                      onClick={() => {
                        const nextStock = Math.max(0, (p.stock || 0) - 1);
                        onQuickPatch(p._id, {
                          stock: nextStock,
                          status: nextStock === 0 ? 'Out of Stock' : 'In Stock',
                        });
                      }}
                      className="p-1 hover:text-[#EF4A23] cursor-pointer"
                      title={t('Decrease stock by one')}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className={`px-2 font-extrabold ${p.stock <= 5 ? 'text-rose-500' : ''}`}>
                      {p.stock}
                    </span>
                    <button
                      onClick={() => {
                        const nextStock = (p.stock || 0) + 1;
                        onQuickPatch(p._id, { stock: nextStock, status: 'In Stock' });
                      }}
                      className="p-1 hover:text-emerald-500 cursor-pointer"
                      title={t('Increase stock by one')}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </td>
                <td className="p-3.5">
                  <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getStatusBadgeClass(p.status)}`}>
                    {t(p.status)}
                  </span>
                </td>
                <td className="p-3.5 text-center">
                  {p.seo?.metaTitle && p.seo?.metaDescription ? (
                    <span
                      title={p.seo.metaTitle}
                      className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                    >
                      OK
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400">
                      {t('Automatic')}
                    </span>
                  )}
                </td>
                <td className="p-3.5">
                  <div className="flex items-center justify-center gap-1.5">
                    <button
                      onClick={() => onQuickPatch(p._id, { featured: !p.featured })}
                      title={p.featured ? t('Remove from homepage feature') : t('Show on homepage')}
                      className={`p-1.5 rounded-lg border transition cursor-pointer ${
                        p.featured
                          ? 'bg-amber-500/15 text-amber-500 border-amber-500/40'
                          : 'border-slate-200 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${p.featured ? 'fill-current' : ''}`} />
                    </button>
                    <button
                      onClick={() => onQuickPatch(p._id, { flashDeal: !p.flashDeal })}
                      title={p.flashDeal ? t('Remove flash deal') : t('Mark as flash deal')}
                      className={`p-1.5 rounded-lg border transition cursor-pointer ${
                        p.flashDeal
                          ? 'bg-orange-500/15 text-[#EF4A23] border-[#EF4A23]/40'
                          : 'border-slate-200 dark:border-slate-700 text-slate-400'
                      }`}
                    >
                      <Flame className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </td>
                <td className="p-3.5 text-right">
                  <div className="inline-flex items-center gap-1">
                    <button
                      onClick={() => onEdit(p)}
                      className="px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#081621] hover:text-white font-bold inline-flex items-center gap-1 cursor-pointer transition"
                    >
                      <Pencil className="w-3.5 h-3.5" /> {t('Edit')}
                    </button>
                    <button
                      onClick={() => onDelete(p._id, p.name)}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                      title={t('Delete product')}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-10 text-center text-sm text-slate-500">
            {products.length === 0
              ? t('No products yet. Add your first product to start your catalog.')
              : t('No products match your current filters.')}
          </div>
        )}
      </div>
    </div>
  );
}

