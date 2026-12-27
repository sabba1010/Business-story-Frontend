import { Link } from 'react-router-dom';
import { ShoppingBag, GitCompare, Heart, Star, Check } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatBDT } from '../utils/format';
import ProductImage from './ProductImage';

export default function ProductCard({ product, compact = false }) {
  const { addToCart, addToCompare, compareList, toggleWishlist, wishlistIds, t } = useApp();

  const isCompared = compareList.some((p) => p.slug === product.slug);
  const isWishlisted = wishlistIds.includes(product._id);
  const savings = (product.regularPrice || 0) - (product.price || 0);
  const discountPct =
    product.regularPrice > product.price
      ? Math.round((savings / product.regularPrice) * 100)
      : 0;

  return (
    <article className="group surface-card rounded-3xl overflow-hidden flex flex-col relative hover:-translate-y-1 hover:border-slate-300/90 dark:hover:border-white/20 hover:shadow-[0_20px_45px_-22px_rgba(15,23,42,0.18)] dark:hover:shadow-[0_24px_50px_-22px_rgba(0,0,0,0.8)] transition-all duration-300">
      {/* Subtle Top Badges */}
      <div className="absolute top-3.5 left-3.5 z-10 flex flex-wrap items-center gap-1.5">
        {discountPct > 0 && (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide bg-[#0B1220]/90 dark:bg-white text-white dark:text-[#0B1220] backdrop-blur-md">
            −{discountPct}%
          </span>
        )}
        {product.badge && (
          <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-white/90 dark:bg-[#0B111C]/90 text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-white/10 backdrop-blur-md">
            {product.badge}
          </span>
        )}
      </div>

      {/* Hover Quick Actions */}
      <div className="absolute top-3.5 right-3.5 z-10 flex flex-col gap-1.5 opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity duration-200">
        <button
          onClick={() => toggleWishlist(product)}
          title={t('Save to Wishlist')}
          className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition cursor-pointer ${
            isWishlisted
              ? 'bg-rose-500 text-white border-rose-500'
              : 'bg-white/92 dark:bg-[#0B111C]/90 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-white/10 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-3.5 h-3.5 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
        <button
          onClick={() => addToCompare(product)}
          title={t(isCompared ? 'Remove from Compare' : 'Add to Compare')}
          className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition cursor-pointer ${
            isCompared
              ? 'bg-[#0B1220] text-white border-[#0B1220] dark:bg-white dark:text-[#0B1220]'
              : 'bg-white/92 dark:bg-[#0B111C]/90 text-slate-600 dark:text-slate-300 border-slate-200/80 dark:border-white/10 hover:text-[#E8502A]'
          }`}
        >
          {isCompared ? <Check className="w-3.5 h-3.5" /> : <GitCompare className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Gallery Image Frame */}
      <Link
        to={`/product/${product.slug}`}
        className="block relative aspect-[4/3] bg-slate-100/80 dark:bg-white/[0.03] overflow-hidden"
      >
        <ProductImage
          src={product.images?.[0]}
          alt={product.seo?.imageAlt || product.name}
          category={product.subCategory || product.category}
          className="w-full h-full object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
        />
      </Link>

      {/* Content */}
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-slate-400">
            {product.brand}
          </span>
          <span
            className={`inline-flex items-center gap-1 text-[10.5px] font-medium ${
              product.status === 'In Stock'
                ? 'text-emerald-600 dark:text-emerald-400'
                : 'text-slate-400'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                product.status === 'In Stock' ? 'bg-emerald-500' : 'bg-slate-400'
              }`}
            />
            {product.status}
          </span>
        </div>

        <Link
          to={`/product/${product.slug}`}
          className="font-semibold text-[14px] text-slate-900 dark:text-slate-50 hover:text-[#E8502A] transition line-clamp-2 leading-snug mb-2.5"
        >
          {product.name}
        </Link>

        {!compact && product.keyFeatures?.length > 0 && (
          <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed mb-3 flex-1">
            {product.keyFeatures.slice(0, 2).join(' · ')}
          </p>
        )}

        {/* Rating */}
        {product.reviewCount > 0 && (
          <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400 mb-3 mt-auto">
            <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
            <span className="font-semibold text-slate-700 dark:text-slate-200">{product.rating}</span>
            <span>({product.reviewCount})</span>
          </div>
        )}

        {/* Price & Action */}
        <div className="pt-3.5 mt-auto border-t border-slate-100 dark:border-white/[0.06] flex items-center justify-between gap-2">
          <div>
            <div className="text-[17px] font-extrabold price-num text-slate-950 dark:text-white leading-none">
              {formatBDT(product.price)}
            </div>
            {savings > 0 && (
              <div className="text-[11px] text-slate-400 line-through price-num mt-1">
                {formatBDT(product.regularPrice)}
              </div>
            )}
          </div>
          <button
            onClick={() => addToCart(product)}
            disabled={product.status === 'Out of Stock'}
            className="h-9 px-4 rounded-full bg-[#0B1220] hover:bg-[#E8502A] dark:bg-white dark:text-[#0B1220] dark:hover:bg-[#E8502A] dark:hover:text-white disabled:opacity-35 text-white text-xs font-semibold flex items-center gap-1.5 transition-all duration-200 cursor-pointer"
          >
            <ShoppingBag className="w-3.5 h-3.5" />
            {t('Add')}
          </button>
        </div>
      </div>
    </article>
  );
}
