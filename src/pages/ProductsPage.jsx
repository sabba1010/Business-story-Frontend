import { useEffect, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  SlidersHorizontal,
  X,
  LayoutGrid,
  List,
  ChevronRight,
  RotateCcw,
  ShoppingCart,
} from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import ProductImage from '../components/ProductImage';
import SEO, { buildCategoryJsonLd, SITE_URL } from '../components/SEO';
import { ALL_CATEGORIES } from '../utils/categories';
import { useApp } from '../context/AppContext';
import { formatBDT, getStatusBadgeClass } from '../utils/format';

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addToCart, categories = ALL_CATEGORIES, t } = useApp();

  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [availableBrands, setAvailableBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState('grid');
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  const category = searchParams.get('category') || '';
  const subCategory = searchParams.get('subCategory') || '';
  const search = searchParams.get('search') || '';
  const selectedBrands = (searchParams.get('brand') || '').split(',').filter(Boolean);
  const selectedStatus = (searchParams.get('status') || '').split(',').filter(Boolean);
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';
  const sort = searchParams.get('sort') || 'featured';
  const page = Number(searchParams.get('page') || 1);

  const [priceInputs, setPriceInputs] = useState({ min: minPrice, max: maxPrice });

  useEffect(() => {
    setPriceInputs({ min: minPrice, max: maxPrice });
  }, [minPrice, maxPrice]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (category) params.set('category', category);
    if (subCategory) params.set('subCategory', subCategory);
    api
      .get(`/products/filters?${params.toString()}`)
      .then((res) => setAvailableBrands(res.data.brands || []))
      .catch(() => {});
  }, [category, subCategory]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams(searchParams);
    params.set('limit', '12');
    api
      .get(`/products?${params.toString()}`)
      .then((res) => {
        setProducts(res.data.products || []);
        setPagination(res.data.pagination || { total: 0, page: 1, pages: 1 });
      })
      .finally(() => setLoading(false));
  }, [searchParams]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) next.set(key, value);
    else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  const toggleMultiParam = (key, value) => {
    const current = (searchParams.get(key) || '').split(',').filter(Boolean);
    const updated = current.includes(value) ? current.filter((v) => v !== value) : [...current, value];
    updateParam(key, updated.join(','));
  };

  const applyPriceFilter = (e) => {
    e.preventDefault();
    const next = new URLSearchParams(searchParams);
    if (priceInputs.min) next.set('minPrice', priceInputs.min);
    else next.delete('minPrice');
    if (priceInputs.max) next.set('maxPrice', priceInputs.max);
    else next.delete('maxPrice');
    next.set('page', '1');
    setSearchParams(next);
  };

  const clearAllFilters = () => {
    setSearchParams({});
  };

  const FilterPanel = (
    <div className="space-y-5">
      {/* Price Range */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
        <h3 className="font-bold text-sm mb-3 text-slate-900 dark:text-white">{t('Price Range (BDT ৳)')}</h3>
        <form onSubmit={applyPriceFilter} className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder={t('Min ৳')}
              value={priceInputs.min}
              onChange={(e) => setPriceInputs((p) => ({ ...p, min: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:border-[#EF4A23]"
            />
            <input
              type="number"
              placeholder={t('Max ৳')}
              value={priceInputs.max}
              onChange={(e) => setPriceInputs((p) => ({ ...p, max: e.target.value }))}
              className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:border-[#EF4A23]"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2 rounded-xl bg-[#081621] hover:bg-[#EF4A23] dark:bg-[#EF4A23] text-white text-xs font-bold transition cursor-pointer"
          >
            {t('Apply Price')}
          </button>
        </form>
        <div className="flex flex-wrap gap-1.5 mt-3">
          {[
            { label: 'Under ৳15k', min: '', max: '15000' },
            { label: '৳15k–৳50k', min: '15000', max: '50000' },
            { label: '৳50k–৳100k', min: '50000', max: '100000' },
            { label: '৳100k+', min: '100000', max: '' },
          ].map((preset) => (
            <button
              key={preset.label}
              onClick={() => {
                const next = new URLSearchParams(searchParams);
                if (preset.min) next.set('minPrice', preset.min);
                else next.delete('minPrice');
                if (preset.max) next.set('maxPrice', preset.max);
                else next.delete('maxPrice');
                next.set('page', '1');
                setSearchParams(next);
              }}
              className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-orange-500/15 hover:text-[#EF4A23] text-[11px] font-semibold transition cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Availability */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
        <h3 className="font-bold text-sm mb-3 text-slate-900 dark:text-white">{t('Availability')}</h3>
        <div className="space-y-2">
          {['In Stock', 'Pre-Order', 'Up Coming'].map((st) => (
            <label key={st} className="flex items-center gap-2.5 text-xs font-medium cursor-pointer">
              <input
                type="checkbox"
                checked={selectedStatus.includes(st)}
                onChange={() => toggleMultiParam('status', st)}
                className="rounded accent-[#EF4A23] w-4 h-4"
              />
              <span>{t(st)}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800">
        <h3 className="font-bold text-sm mb-3 text-slate-900 dark:text-white">{t('Brand')}</h3>
        <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
          {availableBrands.map((b) => (
            <label key={b.name} className="flex items-center justify-between text-xs font-medium cursor-pointer">
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedBrands.includes(b.name)}
                  onChange={() => toggleMultiParam('brand', b.name)}
                  className="rounded accent-[#EF4A23] w-4 h-4"
                />
                <span>{b.name}</span>
              </span>
              <span className="text-[11px] text-slate-400">({b.count})</span>
            </label>
          ))}
        </div>
      </div>

      <button
        onClick={clearAllFilters}
        className="w-full py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 hover:border-[#EF4A23] hover:text-[#EF4A23] transition cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" /> {t('Reset All Filters')}
      </button>
    </div>
  );

  const activeCatObj = category
    ? categories.find((item) => item.name.toLowerCase() === category.toLowerCase())
    : null;
  const seoParams = new URLSearchParams();
  if (category) seoParams.set('category', category);
  if (subCategory) seoParams.set('subCategory', subCategory);
  const seoQs = seoParams.toString();
  const canonicalUrl = `${SITE_URL}/products${seoQs ? `?${seoQs}` : ''}`;

  const seoHeading = search
    ? `Search "${search}"`
    : subCategory
    ? `${subCategory} Price in Bangladesh`
    : category
    ? `${category} Price in Bangladesh`
    : 'All Tech Products Price in Bangladesh';

  const seoTitle = search
    ? `${seoHeading} | Business Story BD`
    : subCategory
    ? `${subCategory} Price in Bangladesh | ${category || 'Tech'} | Business Story BD`
    : activeCatObj?.seoTitle || `${seoHeading} | Business Story BD`;

  const seoDescription = search
    ? `Search results for "${search}" at Business Story BD (businessstorybd.com). Official warranty & express delivery across Bangladesh.`
    : subCategory
    ? `Buy authentic ${subCategory} in Bangladesh at the best cash discount prices from Business Story BD. Compare ${pagination.total} official products with warranty.`
    : activeCatObj?.seoDescription ||
      `Browse ${pagination.total} official computer, laptop, PC component and tech products in Bangladesh at Business Story BD (businessstorybd.com).`;

  const seoKeywords = [
    ...(subCategory ? [`${subCategory} price in bd`, `${subCategory} price in bangladesh`, subCategory] : []),
    ...(activeCatObj?.seoKeywords || []),
    search,
    'business story bd',
    'businessstorybd.com',
  ].filter(Boolean);

  const categoryJsonLd = buildCategoryJsonLd({
    category,
    subCategory,
    search,
    products,
    total: pagination.total,
    canonicalUrl,
  });

  return (
    <div className="max-w-7xl mx-auto px-4 py-6">
      <SEO
        title={seoTitle}
        description={seoDescription}
        keywords={seoKeywords}
        canonical={canonicalUrl}
        robots={search ? 'noindex, follow' : 'index, follow'}
        jsonLd={categoryJsonLd}
      />
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 mb-4 flex-wrap">
        <Link to="/" className="hover:text-[#EF4A23]">{t('Home')}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to="/products" className="hover:text-[#EF4A23]">{t('All Products')}</Link>
        {category && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link to={`/products?category=${encodeURIComponent(category)}`} className="hover:text-[#EF4A23]">
              {category}
            </Link>
          </>
        )}
        {subCategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-900 dark:text-white font-semibold">{subCategory}</span>
          </>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:block lg:col-span-3">{FilterPanel}</aside>

        {/* Main Listing */}
        <div className="lg:col-span-9 space-y-4">
          {/* Sleek Category & Sub-Category Navigator */}
          <div className="surface-card rounded-2xl p-3.5 space-y-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
              <button
                onClick={() => {
                  const next = new URLSearchParams(searchParams);
                  next.delete('category');
                  next.delete('subCategory');
                  next.set('page', '1');
                  setSearchParams(next);
                }}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer ${
                  !category
                    ? 'bg-[#0B1220] text-white dark:bg-white dark:text-[#0B1220]'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {t('All')} ({categories.length})
              </button>
              {categories.map((cat) => {
                const active = category.toLowerCase() === cat.name.toLowerCase();
                return (
                  <button
                    key={cat.name}
                    onClick={() => {
                      const next = new URLSearchParams(searchParams);
                      next.set('category', cat.name);
                      next.delete('subCategory');
                      next.set('page', '1');
                      setSearchParams(next);
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition cursor-pointer ${
                      active
                        ? 'bg-[#E8502A] text-white'
                        : 'bg-slate-100 dark:bg-white/5 text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white'
                    }`}
                  >
                    <cat.icon className="w-3.5 h-3.5" />
                    {t(cat.short)}
                  </button>
                );
              })}
            </div>

            {activeCatObj?.subs?.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                <button
                  onClick={() => updateParam('subCategory', '')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                    !subCategory
                      ? 'bg-[#0B1220] text-white dark:bg-white dark:text-[#0B1220]'
                      : 'bg-slate-50 dark:bg-white/[0.04] text-slate-500 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {t('All')} {t(category)}
                </button>
                {activeCatObj.subs.map((sub) => (
                  <button
                    key={sub}
                    onClick={() => updateParam('subCategory', sub)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition cursor-pointer ${
                      subCategory.toLowerCase() === sub.toLowerCase()
                        ? 'bg-[#E8502A]/15 text-[#E8502A] ring-1 ring-[#E8502A]/30'
                        : 'bg-slate-50 dark:bg-white/[0.04] text-slate-600 dark:text-slate-300 hover:text-[#E8502A]'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Toolbar */}
          <div className="surface-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-lg font-extrabold text-slate-900 dark:text-white">
                {search
                  ? `${t('Search')}: "${search}"`
                  : t(subCategory || category || 'All Tech Products')}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('Showing')} {products.length} {t('of')} {pagination.total} {t('official products')}
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setMobileFilterOpen(true)}
                className="lg:hidden px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" /> {t('Filters')}
              </button>

              <select
                value={sort}
                onChange={(e) => updateParam('sort', e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold outline-none focus:border-[#EF4A23]"
              >
                <option value="featured">{t('Sort: Featured')}</option>
                <option value="price_asc">{t('Price: Low to High')}</option>
                <option value="price_desc">{t('Price: High to Low')}</option>
                <option value="rating">{t('Top Rated')}</option>
                <option value="newest">{t('Newest Arrivals')}</option>
              </select>

              <div className="hidden sm:flex rounded-xl border border-slate-300 dark:border-slate-700 overflow-hidden">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 cursor-pointer ${viewMode === 'grid' ? 'bg-[#EF4A23] text-white' : 'bg-transparent'}`}
                  aria-label={t('Grid View')}
                >
                  <LayoutGrid className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 cursor-pointer ${viewMode === 'list' ? 'bg-[#EF4A23] text-white' : 'bg-transparent'}`}
                  aria-label={t('List View')}
                >
                  <List className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Product Grid / List */}
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="h-80 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800">
              <h3 className="font-bold text-lg mb-1">{t('No matching products found')}</h3>
              <p className="text-sm text-slate-500 mb-5">{t('Try adjusting your price range, brand, or search query.')}</p>
              <button
                onClick={clearAllFilters}
                className="px-5 py-2.5 rounded-xl bg-[#EF4A23] text-white text-sm font-bold cursor-pointer"
              >
                {t('Clear All Filters')}
              </button>
            </div>
          ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {products.map((product) => (
                <div
                  key={product._id}
                  className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row gap-4 hover:border-[#EF4A23] transition"
                >
                  <Link to={`/product/${product.slug}`} className="w-full sm:w-44 h-36 rounded-xl overflow-hidden shrink-0">
                    <ProductImage src={product.images?.[0]} alt={product.name} className="w-full h-full object-cover" />
                  </Link>
                  <div className="flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[11px] font-bold text-slate-400 uppercase">{product.brand}</span>
                        <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${getStatusBadgeClass(product.status)}`}>
                          {product.status}
                        </span>
                      </div>
                      <Link to={`/product/${product.slug}`} className="font-bold text-base hover:text-[#EF4A23] transition">
                        {product.name}
                      </Link>
                      <ul className="mt-2 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                        {product.keyFeatures?.slice(0, 3).map((f, i) => (
                          <li key={i}>• {f}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  <div className="sm:w-44 sm:border-l border-slate-200 dark:border-slate-800 sm:pl-4 flex sm:flex-col justify-between items-center sm:items-end">
                    <div className="sm:text-right">
                      <div className="text-xl font-extrabold text-[#EF4A23]">{formatBDT(product.price)}</div>
                      {product.regularPrice > product.price && (
                        <div className="text-xs text-slate-400 line-through">{formatBDT(product.regularPrice)}</div>
                      )}
                    </div>
                    <button
                      onClick={() => addToCart(product)}
                      className="px-4 py-2.5 rounded-xl bg-[#081621] hover:bg-[#EF4A23] dark:bg-[#EF4A23] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <ShoppingCart className="w-4 h-4" /> Buy Now
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Pagination */}
          {pagination.pages > 1 && (
            <div className="flex items-center justify-center gap-2 pt-4">
              {Array.from({ length: pagination.pages }).map((_, idx) => {
                const p = idx + 1;
                return (
                  <button
                    key={p}
                    onClick={() => {
                      const next = new URLSearchParams(searchParams);
                      next.set('page', String(p));
                      setSearchParams(next);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`w-9 h-9 rounded-xl text-xs font-bold transition cursor-pointer ${
                      page === p
                        ? 'bg-[#EF4A23] text-white shadow-md'
                        : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-[#EF4A23]'
                    }`}
                  >
                    {p}
                  </button>
                );
              })}
            </div>
          )}

          {/* Category SEO Content Block (Great for Google Indexing & Buyers) */}
          {!search && (
            <section className="surface-card rounded-2xl p-6 space-y-2.5 mt-4">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                {seoHeading} — Business Story BD
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                {seoDescription}
              </p>
              {activeCatObj?.subs?.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {activeCatObj.subs.map((sub) => (
                    <Link
                      key={sub}
                      to={`/products?category=${encodeURIComponent(activeCatObj.name)}&subCategory=${encodeURIComponent(sub)}`}
                      className="px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/[0.05] hover:bg-[#E8502A] hover:text-white text-[11px] font-medium text-slate-600 dark:text-slate-300 transition"
                    >
                      {sub}
                    </Link>
                  ))}
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {mobileFilterOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/60" onClick={() => setMobileFilterOpen(false)} />
          <div className="relative z-10 w-80 max-w-[85vw] bg-slate-50 dark:bg-slate-950 h-full overflow-y-auto p-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-extrabold text-base">Filter Products</h2>
              <button
                onClick={() => setMobileFilterOpen(false)}
                className="w-10 h-10 rounded-lg bg-slate-200 dark:bg-slate-800 flex items-center justify-center"
                aria-label={t('Close filters')}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {FilterPanel}
          </div>
        </div>
      )}
    </div>
  );
}
