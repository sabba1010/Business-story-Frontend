import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Tag, Copy, ArrowRight, Flame } from 'lucide-react';
import api from '../api/client';
import { useApp } from '../context/AppContext';
import ProductCard from '../components/ProductCard';
import SEO from '../components/SEO';

export default function OffersPage() {
  const { showToast, t } = useApp();
  const [offers, setOffers] = useState([]);
  const [flashDeals, setFlashDeals] = useState([]);

  useEffect(() => {
    Promise.all([api.get('/store/offers'), api.get('/products?flashDeal=true&limit=12')]).then(
      ([offRes, prodRes]) => {
        setOffers(offRes.data.offers || []);
        setFlashDeals(prodRes.data.products || []);
      }
    ).catch((err) => {
      showToast(err.response?.data?.message || 'Failed to load offers', 'error');
    });
  }, [showToast]);

  const copyCode = (code) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    showToast(`${t('Coupon code')} "${code}" ${t('copied! Apply it at checkout.')}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">
      <SEO
        title="Offers, Promo Codes & Flash Deals | Business Story BD"
        description="Save big on laptops, gaming PCs, RTX GPUs, and monitors in Bangladesh at Business Story BD (businessstorybd.com) with active promo codes and flash deals."
      />
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-500/10 text-[#F05A28] text-xs font-extrabold">
          <Tag className="w-3.5 h-3.5" /> {t('ACTIVE CAMPAIGNS & COUPONS')}
        </span>
        <h1 className="text-3xl font-extrabold">{t('Business Story BD Offers & Flash Deals')}</h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t('Copy any promo code below and use it during checkout for instant BDT savings!')}
        </p>
      </div>

      {/* Promo Cards */}
      {offers.length === 0 ? (
        <div className="rounded-2xl p-8 text-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-sm text-slate-500">
          {t('No active offers. Please check back later.')}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {offers.map((offer) => (
          <div
            key={offer.id}
            className={`rounded-3xl p-6 text-white bg-gradient-to-br ${offer.accent} shadow-lg flex flex-col justify-between gap-4`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-[11px] font-extrabold">
                  {offer.badge}
                </span>
                <span className="text-xs text-white/80">{t('Valid until:')} {offer.validUntil}</span>
              </div>
              <h2 className="text-xl font-extrabold leading-snug">{offer.title}</h2>
              <p className="text-xs sm:text-sm text-white/90 mt-1.5 leading-relaxed">{offer.subtitle}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-white/20">
              <button
                onClick={() => copyCode(offer.couponCode)}
                className="px-4 py-2 rounded-xl bg-black/25 hover:bg-black/40 border border-white/30 text-xs font-extrabold flex items-center gap-2 cursor-pointer transition"
              >
                <span>CODE: {offer.couponCode}</span>
                <Copy className="w-3.5 h-3.5" />
              </button>
              <Link
                to={offer.ctaLink}
                className="px-4 py-2 rounded-xl bg-white text-slate-900 hover:bg-slate-100 text-xs font-extrabold flex items-center gap-1.5 transition"
              >
                {offer.ctaText} <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
          ))}
        </div>
      )}

      {/* Flash Deal Products */}
      {flashDeals.length > 0 && <section>
        <div className="flex items-center gap-2 mb-5">
          <Flame className="w-6 h-6 text-[#EF4A23]" />
          <h2 className="text-2xl font-extrabold">{t('Hot Flash Deal Products')}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {flashDeals.map((p) => (
            <ProductCard key={p._id} product={p} />
          ))}
        </div>
      </section>}
    </div>
  );
}
