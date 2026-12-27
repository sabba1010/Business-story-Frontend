import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Cpu,
  Laptop,
  ArrowRight,
  ArrowUpRight,
  GitCompare,
  PackageSearch,
  MapPin,
  Flame,
  ChevronLeft,
  ChevronRight,
  Layers,
} from 'lucide-react';
import api from '../api/client';
import ProductCard from '../components/ProductCard';
import SEO from '../components/SEO';
import { ALL_CATEGORIES } from '../utils/categories';
import { useApp } from '../context/AppContext';

const HERO_SLIDES = [
  {
    eyebrow: 'Business Story BD · Official Store',
    title: 'Precision hardware for builders & creators.',
    subtitle:
      'Authentic laptops, RTX graphics cards, and custom-tuned workstations with official warranty and express delivery across Bangladesh.',
    ctaText: 'Explore Catalog',
    ctaLink: '/products',
    secondaryText: 'Configure a PC',
    secondaryLink: '/pc-builder',
    image: '/og-business-story-bd.png',
  },
  {
    eyebrow: 'Laptops & Ultrabooks',
    title: 'Flagship power, effortlessly portable.',
    subtitle:
      'Curated MacBook, ROG Strix, and Legion machines at transparent cash discount pricing with 0% EMI up to 12 months.',
    ctaText: 'Shop Laptops',
    ctaLink: '/products?category=Laptop',
    secondaryText: 'View Offers',
    secondaryLink: '/offers',
    image: 'https://images.unsplash.com/photo-1603302576837-37561b2e2302?auto=format&fit=crop&w=1200&q=85',
  },
  {
    eyebrow: 'Interactive PC Builder',
    title: 'Build smarter with live compatibility checks.',
    subtitle:
      'Multi-RAM and multi-SSD support, AM5/LGA1700 socket verification, PSU wattage calculator, and shareable build links.',
    ctaText: 'Launch Builder',
    ctaLink: '/pc-builder',
    secondaryText: 'Ready Desktops',
    secondaryLink: '/products?category=Desktop',
    image: 'https://images.unsplash.com/photo-1593640408182-31c70c8268f5?auto=format&fit=crop&w=1200&q=85',
  },
];

const BRANDS = [
  'AMD', 'Intel', 'ASUS', 'MSI', 'Gigabyte', 'Apple',
  'Lenovo', 'LG', 'Samsung', 'Corsair', 'Logitech', 'Keychron',
];

export default function HomePage() {
  const navigate = useNavigate();
  const { categories = ALL_CATEGORIES, t } = useApp();
  const [slide, setSlide] = useState(0);
  const [featured, setFeatured] = useState([]);
  const [flashDeals, setFlashDeals] = useState([]);
  const [catCounts, setCatCounts] = useState({});
  const [activeTab, setActiveTab] = useState('All');
  const [trackInput, setTrackInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState({ h: 5, m: 42, s: 18 });

  useEffect(() => {
    const t = setInterval(() => setSlide((s) => (s + 1) % HERO_SLIDES.length), 6500);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const tick = setInterval(() => {
      setCountdown((prev) => {
        if (prev.s > 0) return { ...prev, s: prev.s - 1 };
        if (prev.m > 0) return { ...prev, m: prev.m - 1, s: 59 };
        if (prev.h > 0) return { h: prev.h - 1, m: 59, s: 59 };
        return { h: 5, m: 59, s: 59 };
      });
    }, 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    Promise.all([
      api.get('/products?featured=true&limit=12'),
      api.get('/products?sort=newest&limit=12'),
      api.get('/products?flashDeal=true&limit=6'),
      api.get('/products/filters'),
    ])
      .then(([featRes, latestRes, flashRes, filterRes]) => {
        const featList = featRes.data.products || [];
        const latestList = latestRes.data.products || [];
        // Show featured products first; if none are marked featured yet, show latest added products automatically
        setFeatured(featList.length > 0 ? featList : latestList);
        setFlashDeals(flashRes.data.products || []);
        const map = {};
        (filterRes.data.categories || []).forEach((c) => {
          map[c.name] = c.count;
        });
        setCatCounts(map);
      })
      .finally(() => setLoading(false));
  }, []);

  const currentHero = HERO_SLIDES[slide];
  const filteredFeatured =
    activeTab === 'All' ? featured : featured.filter((p) => p.category === activeTab);

  const handleQuickTrack = (e) => {
    e.preventDefault();
    if (!trackInput.trim()) return;
    navigate(`/track-order?id=${encodeURIComponent(trackInput.trim())}`);
  };

  const siteUrl = 'https://businessstorybd.com';
  const homeJsonLd = [
    {
      '@context': 'https://schema.org',
      '@type': 'Organization',
      name: 'Business Story BD',
      url: siteUrl,
      logo: `${siteUrl}/logo-business-story-bd.png`,
      contactPoint: {
        '@type': 'ContactPoint',
        telephone: '+8801838703850',
        email: 'businessstorybd@gmail.com',
        contactType: 'customer service',
        areaServed: 'BD',
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'House No# 57/58, Road No# 03, Block# A, Mirpur-06',
        addressLocality: 'Dhaka',
        postalCode: '1216',
        addressCountry: 'BD',
      },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: 'Business Story BD',
      url: siteUrl,
      potentialAction: {
        '@type': 'SearchAction',
        target: `${siteUrl}/products?search={search_term_string}`,
        'query-input': 'required name=search_term_string',
      },
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-5 py-8 space-y-16 overflow-x-clip">
      <SEO
        title="Business Story BD — Leading Computer, Laptop & Tech Store in Bangladesh"
        description="Shop authentic laptops, gaming PCs, RTX graphics cards, processors, monitors, and custom PC builds in Bangladesh at Business Story BD (businessstorybd.com) with official warranty."
        keywords={[
          'business story bd',
          'businessstorybd.com',
          'computer shop bangladesh',
          'laptop price in bd',
          'pc builder bangladesh',
        ]}
        canonical={`${siteUrl}/`}
        image={`${siteUrl}/og-business-story-bd.png`}
        jsonLd={homeJsonLd}
      />

      {/* FLAGSHIP BENTO HERO */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Primary Studio Showcase */}
        <div className="lg:col-span-8 xl:col-span-9 relative rounded-[28px] overflow-hidden bg-[#060B14] text-white min-h-[410px] md:min-h-[460px] flex items-center ring-1 ring-white/10 shadow-[0_24px_60px_-24px_rgba(2,6,23,0.55)]">
          <img
            src={currentHero.image}
            alt={t(currentHero.title)}
            fetchPriority="high"
            decoding="async"
            className={`absolute inset-0 w-full h-full object-cover transition-all duration-700 ${
              slide === 0 ? 'opacity-55 object-right' : 'opacity-35'
            }`}
          />
          <div className="absolute inset-0 bg-tech-grid opacity-55" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#060B14] via-[#060B14]/88 to-[#060B14]/25" />
          <div className="absolute -bottom-28 -left-20 w-80 h-80 rounded-full bg-[#E8502A]/18 blur-[90px] pointer-events-none" />

          <div className="relative z-10 p-8 md:p-12 lg:p-14 max-w-xl space-y-5">
            <div className="inline-flex items-center gap-2 text-[11px] font-semibold tracking-[0.14em] uppercase text-slate-300">
              <span className="w-6 h-[1.5px] bg-[#E8502A]" />
              {t(currentHero.eyebrow)}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-[-0.035em] text-white">
              {t(currentHero.title)}
            </h1>

            <p className="text-sm sm:text-[15px] text-slate-300/90 leading-relaxed max-w-md font-normal">
              {t(currentHero.subtitle)}
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <Link
                to={currentHero.ctaLink}
                className="h-11 px-6 rounded-full bg-white text-[#060B14] hover:bg-[#E8502A] hover:text-white font-semibold text-[13px] inline-flex items-center gap-2 transition-all duration-200 shadow-lg shadow-black/25"
              >
                {t(currentHero.ctaText)}
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to={currentHero.secondaryLink}
                className="h-11 px-5 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/15 text-white font-medium text-[13px] inline-flex items-center backdrop-blur-md transition"
              >
                {t(currentHero.secondaryText)}
              </Link>
            </div>
          </div>

          {/* Minimal Slider Controls */}
          <div className="absolute bottom-6 right-7 z-10 flex items-center gap-2">
            <div className="flex items-center gap-1.5 mr-2">
              {HERO_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setSlide(idx)}
                  className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                    slide === idx ? 'w-7 bg-white' : 'w-1.5 bg-white/30 hover:bg-white/60'
                  }`}
                  aria-label={`Slide ${idx + 1}`}
                />
              ))}
            </div>
            <button
              onClick={() => setSlide((s) => (s - 1 + HERO_SLIDES.length) % HERO_SLIDES.length)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center transition cursor-pointer"
              aria-label={t('Previous slide')}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setSlide((s) => (s + 1) % HERO_SLIDES.length)}
              className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 backdrop-blur-md flex items-center justify-center transition cursor-pointer"
              aria-label={t('Next slide')}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Right Executive Bento Stack */}
        <div className="lg:col-span-4 xl:col-span-3 flex flex-col gap-5">
          {/* Dark Obsidian PC Builder Card */}
          <Link
            to="/pc-builder"
            className="flex-1 rounded-[28px] p-6 bg-[#0B1220] text-white ring-1 ring-white/10 relative overflow-hidden group flex flex-col justify-between shadow-lg shadow-slate-950/15"
          >
            <div className="absolute -top-12 -right-12 w-36 h-36 rounded-full bg-[#E8502A]/20 blur-2xl group-hover:bg-[#E8502A]/30 transition-colors" />
            <div className="relative flex items-center justify-between">
              <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center">
                <Cpu className="w-5 h-5 text-[#E8502A]" />
              </div>
              <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-white group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-all" />
            </div>
            <div className="relative mt-6">
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-[#E8502A]">
                {t('Compatibility Engine')}
              </div>
              <h2 className="font-display text-lg font-bold mt-1 leading-snug">
                {t('Smart PC Builder')}
              </h2>
              <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                {t('Multi-RAM, multi-SSD, live socket check & PSU wattage calculator.')}
              </p>
            </div>
          </Link>

          {/* Clean Light/Dark Order Tracker Card */}
          <div className="surface-card rounded-[28px] p-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <PackageSearch className="w-4 h-4 text-[#E8502A]" />
                <h2 className="font-semibold text-[13.5px] text-slate-900 dark:text-white">
                  {t('Track Shipment')}
                </h2>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-3.5">
                {t('Enter your Order ID for live courier status.')}
              </p>
              <form onSubmit={handleQuickTrack} className="space-y-2.5">
                <input
                  type="text"
                  value={trackInput}
                  onChange={(e) => setTrackInput(e.target.value)}
                  placeholder={t('Enter your Order ID')}
                  className="w-full h-10 px-4 rounded-full border border-slate-200 dark:border-white/10 bg-slate-50 dark:bg-white/5 text-xs font-medium outline-none focus:ring-2 focus:ring-[#E8502A]/40 focus:border-[#E8502A] transition"
                />
                <button
                  type="submit"
                  className="w-full h-10 rounded-full bg-[#0B1220] hover:bg-[#E8502A] dark:bg-white dark:text-[#0B1220] dark:hover:bg-[#E8502A] dark:hover:text-white text-white text-xs font-semibold transition cursor-pointer"
                >
                  {t('Track Live')}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* UNDERSTATED UTILITY STRIP */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { to: '/products?category=Laptop', icon: Laptop, title: 'Laptop Studio', desc: 'MacBook, ROG & Legion' },
          { to: '/compare', icon: GitCompare, title: 'Side-by-Side', desc: 'Compare up to 4 specs' },
          { to: '/offers', icon: Flame, title: 'Active Offers', desc: 'Verified promo codes' },
          { to: '/branches', icon: MapPin, title: 'Showrooms', desc: 'Dhaka & nationwide hubs' },
        ].map((item) => (
          <Link
            key={item.title}
            to={item.to}
            className="surface-card rounded-2xl p-5 flex items-center gap-4 hover:border-slate-300 dark:hover:border-white/20 transition group"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-white/[0.06] flex items-center justify-center shrink-0 group-hover:bg-[#0B1220] group-hover:text-white dark:group-hover:bg-white dark:group-hover:text-[#0B1220] transition-colors">
              <item.icon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="text-[13.5px] font-semibold text-slate-900 dark:text-white">
                {t(item.title)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">{t(item.desc)}</div>
            </div>
          </Link>
        ))}
      </section>

      {/* ALL 16 DEPARTMENTS / CATEGORIES */}
      <section>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-7">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E8502A] mb-1">
            {t('All Departments')} ({categories.length})
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white">
              {t('Shop by category')}
            </h2>
          </div>
          <Link
            to="/products"
            className="text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white inline-flex items-center gap-1 transition"
          >
            {t('Explore full catalog')} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-4 gap-3.5">
          {categories.map((cat) => {
            const count = catCounts[cat.name] || 0;
            return (
              <Link
                key={cat.name}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                className="group surface-card rounded-2xl p-4.5 hover:border-slate-300 dark:hover:border-white/20 hover:-translate-y-0.5 transition-all duration-200 flex items-start gap-3.5"
              >
                <div className="w-11 h-11 rounded-2xl bg-slate-100/90 dark:bg-white/[0.06] group-hover:bg-[#E8502A] flex items-center justify-center shrink-0 transition-colors duration-200">
                  <cat.icon className="w-5 h-5 text-slate-700 dark:text-slate-200 group-hover:text-white transition-colors" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[13.5px] font-semibold text-slate-900 dark:text-white truncate group-hover:text-[#E8502A] transition-colors">
                      {cat.name}
                    </span>
                    {count > 0 && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0">
                        {count}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                    {cat.desc}
                  </p>
                  <div className="text-[10.5px] text-slate-400 dark:text-slate-500 mt-1.5 truncate">
                    {cat.subs.slice(0, 2).join(' · ')}
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* FLASH DEALS (only renders when admin marks products as flashDeal) */}
      {flashDeals.length > 0 && (
        <section className="rounded-[28px] bg-[#060B14] p-7 md:p-10 text-white ring-1 ring-white/10 shadow-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
            <div>
              <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E8502A] mb-1">
                {t('Limited Time')}
              </div>
              <h2 className="font-display text-2xl md:text-3xl font-extrabold">{t('Flash Deals')}</h2>
            </div>
            <div className="flex items-center gap-2">
              {[
                { val: countdown.h, label: 'HRS' },
                { val: countdown.m, label: 'MIN' },
                { val: countdown.s, label: 'SEC' },
              ].map((t) => (
                <div
                  key={t.label}
                  className="w-14 py-2 rounded-2xl bg-white/[0.06] border border-white/10 text-center"
                >
                  <div className="text-base font-bold price-num text-white">
                    {String(t.val).padStart(2, '0')}
                  </div>
                  <div className="text-[9px] font-semibold tracking-wider text-slate-400">{t.label}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {flashDeals.slice(0, 6).map((prod) => (
              <ProductCard key={prod._id} product={prod} compact />
            ))}
          </div>
        </section>
      )}

      {/* FEATURED COLLECTION */}
      <section>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-8">
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E8502A] mb-1">
              {t('Curated Selection')}
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-950 dark:text-white">
              {t('Featured products')}
            </h2>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-slate-200/60 dark:bg-white/[0.05] p-1 rounded-full w-fit">
            {Array.from(new Set(['All', ...featured.map((p) => p.category), 'Component', 'Laptop', 'Monitor', 'Accessories', 'Desktop']))
              .slice(0, 7)
              .map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeTab === tab
                    ? 'bg-white dark:bg-white text-slate-950 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white'
                }`}
              >
                {t(tab)}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-80 rounded-3xl bg-slate-200/70 dark:bg-white/[0.05] animate-pulse" />
            ))}
          </div>
        ) : filteredFeatured.length === 0 ? (
          <div className="surface-card rounded-[28px] p-12 md:p-16 text-center space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/[0.06] flex items-center justify-center mx-auto">
              <Layers className="w-5 h-5 text-slate-500 dark:text-slate-300" />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                {featured.length === 0 ? t('Your storefront is ready') : `${t('No products in')} ${t(activeTab)}`}
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                {featured.length === 0
                  ? t('Add official products with specs, compatibility tags, and SEO metadata directly from the Admin Console.')
                  : t('Switch to another category or add featured items from your Admin Console.')}
              </p>
            </div>
            <div className="pt-2">
              <Link
                to="/admin"
                className="h-10 px-6 rounded-full bg-[#0B1220] hover:bg-[#E8502A] dark:bg-white dark:text-[#0B1220] dark:hover:bg-[#E8502A] dark:hover:text-white text-white text-xs font-semibold inline-flex items-center gap-2 transition"
              >
                {t('Open Admin Console')}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {filteredFeatured.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}

        <div className="text-center mt-10">
          <Link
            to="/products"
            className="h-11 px-7 rounded-full border border-slate-300 dark:border-white/15 hover:border-slate-950 dark:hover:border-white text-slate-900 dark:text-white text-xs font-semibold inline-flex items-center gap-2 transition"
          >
            Browse Full Catalog
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* AUTHORIZED BRANDS */}
      <section className="pt-4">
        <div className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-slate-400 mb-6">
          Authorized Hardware Partners
        </div>
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2.5">
          {BRANDS.map((brand) => (
            <Link
              key={brand}
              to={`/products?brand=${encodeURIComponent(brand)}`}
              className="py-4 px-4 rounded-2xl surface-card hover:border-slate-300 dark:hover:border-white/20 text-center font-display font-bold text-sm tracking-tight text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white transition"
            >
              {brand}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
