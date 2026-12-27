import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  GitCompare,
  Cpu,
  User,
  Sun,
  Moon,
  MapPin,
  Menu,
  X,
  ChevronDown,
  ShieldCheck,
  ArrowRight,
  LayoutGrid,
  Languages,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../api/client';
import { formatBDT } from '../utils/format';
import { ALL_CATEGORIES } from '../utils/categories';
import ProductImage from './ProductImage';
import BrandLogo from './BrandLogo';

const PRIMARY_NAV_NAMES = [
  'Desktop',
  'Laptop',
  'Component',
  'Monitor',
  'Phone',
  'Tablet',
  'Networking',
  'Accessories',
];
export default function Header() {
  const { theme, toggleTheme, cartCount, setCartOpen, compareList, user, categories = ALL_CATEGORIES, language, setLanguage, t } = useApp();
  const navigate = useNavigate();
  const primaryNav = PRIMARY_NAV_NAMES
    .map((name) => categories.find((category) => category.name === name))
    .filter(Boolean);

  const [query, setQuery] = useState('');
  const [announcements, setAnnouncements] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [allCatsOpen, setAllCatsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchRef = useRef(null);
  const allCatsRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    api
      .get('/store/announcements')
      .then((res) => setAnnouncements(res.data.announcements || []))
      .catch(() => setAnnouncements([]));
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(() => {
      api
        .get(`/products/search/suggest?q=${encodeURIComponent(trimmed)}`)
        .then((res) => setSuggestions(res.data.suggestions || []))
        .catch(() => setSuggestions([]));
    }, 220);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
      if (allCatsRef.current && !allCatsRef.current.contains(e.target)) {
        setAllCatsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    setShowDropdown(false);
    navigate(`/products?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header
      className={`sticky top-0 z-40 transition-shadow duration-300 ${
        scrolled ? 'shadow-[0_10px_30px_-15px_rgba(2,6,23,0.28)]' : ''
      }`}
    >
      {/* Ultra-slim executive utility strip */}
      <div className="bg-[#05080F] text-slate-400 border-b border-white/[0.06] hidden md:block">
        <div className="max-w-7xl mx-auto px-5 h-8 flex items-center justify-between text-[11px] font-medium">
          <div className="flex items-center gap-3 min-w-0 flex-1 mr-6">
            <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
            {announcements.length > 0 ? (
              <div className="flex items-center gap-4 overflow-hidden whitespace-nowrap">
                {announcements.map((item) =>
                  item.link ? (
                    <a
                      key={item._id}
                      href={item.link}
                      className="text-slate-300 hover:text-[#EF4A23] truncate transition"
                    >
                      {item.text}
                    </a>
                  ) : (
                    <span key={item._id} className="text-slate-300 truncate">
                      {item.text}
                    </span>
                  )
                )}
              </div>
            ) : (
              <span>{t('Official Warranty & Nationwide Delivery across Bangladesh')}</span>
            )}
          </div>
          <div className="flex items-center gap-5">
            <a href="tel:+8801838703850" className="hover:text-white transition">
              +880 1838-703850
            </a>
            <span>{t('10AM - 8PM (Sat - Thu)')}</span>
            <Link to="/offers" className="hover:text-white transition">
              {t('Offers')}
            </Link>
            <Link to="/track-order" className="hover:text-white transition">
              {t('Track Order')}
            </Link>
            <Link to="/branches" className="hover:text-white transition flex items-center gap-1">
              <MapPin className="w-3 h-3 text-[#E8502A]" />
              {t('Showrooms')}
            </Link>
          </div>
        </div>
      </div>

      {/* Main Navigation Surface */}
      <div className="relative z-40 bg-[#080D16]/95 backdrop-blur-xl text-white border-b border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-3 sm:px-5 h-[60px] sm:h-[68px] flex items-center gap-1.5 sm:gap-4 md:gap-6">
          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-2 -ml-1 rounded-xl hover:bg-white/10 transition cursor-pointer"
            aria-label={t('Toggle Menu')}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {/* Brand Logo */}
          <Link to="/" className="group shrink-0" aria-label="Business Story BD Home">
            <BrandLogo size="sm" showTagline lightText compactOnMobile />
          </Link>

          {/* Minimalist Spotlight Search */}
          <div ref={searchRef} className="flex-1 max-w-xl relative hidden sm:block mx-auto">
            <form onSubmit={handleSearchSubmit} className="relative group">
              <Search className="w-4 h-4 text-slate-400 group-focus-within:text-[#E8502A] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none transition-colors" />
              <input
                type="text"
                value={query}
                onFocus={() => setShowDropdown(true)}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setShowDropdown(true);
                }}
                placeholder={t('Search laptops, GPUs, processors, monitors...')}
                className="w-full h-10 pl-11 pr-4 rounded-full bg-white/[0.07] hover:bg-white/[0.11] focus:bg-white text-white focus:text-slate-900 placeholder:text-slate-400 focus:placeholder:text-slate-500 text-[13px] outline-none ring-1 ring-white/10 focus:ring-2 focus:ring-[#E8502A]/60 transition-all"
              />
            </form>

            {/* Instant Suggestions Dropdown */}
            {showDropdown && query.trim().length >= 2 && (
              <div className="absolute left-0 right-0 top-12 bg-white dark:bg-[#0B111C] text-slate-900 dark:text-slate-100 rounded-2xl shadow-2xl shadow-black/25 border border-slate-200/80 dark:border-white/10 overflow-hidden z-50">
                {suggestions.length === 0 ? (
                  <div className="p-6 text-xs text-slate-500 text-center">
                    {t('No instant matches for')} &ldquo;{query}&rdquo;. {t('Press Enter to search the catalog.')}
                  </div>
                ) : (
                  <div className="divide-y divide-slate-100 dark:divide-white/5 max-h-96 overflow-y-auto">
                    {suggestions.map((item) => (
                      <Link
                        key={item.slug}
                        to={`/product/${item.slug}`}
                        onClick={() => {
                          setShowDropdown(false);
                          setQuery('');
                        }}
                        className="flex items-center gap-3.5 p-3 hover:bg-slate-50 dark:hover:bg-white/5 transition"
                      >
                        <ProductImage
                          src={item.images?.[0]}
                          alt={item.name}
                          className="w-11 h-11 rounded-xl object-cover shrink-0 border border-slate-200/70 dark:border-white/10"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="text-[13px] font-semibold truncate">{item.name}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400">
                            {item.brand} · {item.category} ·{' '}
                            <span className="text-emerald-600 dark:text-emerald-400 font-medium">{item.status}</span>
                          </div>
                        </div>
                        <div className="text-[13px] font-bold price-num text-slate-900 dark:text-white shrink-0">
                          {formatBDT(item.price)}
                        </div>
                      </Link>
                    ))}
                    <button
                      onClick={handleSearchSubmit}
                      className="w-full py-2.5 px-4 text-xs font-semibold text-[#E8502A] hover:bg-slate-50 dark:hover:bg-white/5 flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {t('View all results for')} &ldquo;{query}&rdquo; <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Minimal Action Group */}
          <div className="flex items-center gap-0 sm:gap-1.5 md:gap-2 ml-auto shrink-0">
            <Link
              to="/pc-builder"
              className="hidden sm:flex px-3.5 md:px-4 h-9 rounded-full bg-white text-[#080D16] hover:bg-[#E8502A] hover:text-white text-xs font-bold items-center gap-1.5 transition-all duration-200 shadow-sm shrink-0"
            >
              <Cpu className="w-3.5 h-3.5" />
              <span>{t('PC Builder')}</span>
            </Link>

            <button
              onClick={() => setLanguage(language === 'bn' ? 'en' : 'bn')}
              title={language === 'bn' ? 'Switch to English' : 'বাংলা ভাষায় দেখুন'}
              aria-label={language === 'bn' ? 'Switch to English' : 'Switch to Bangla'}
              className="h-10 w-10 sm:w-auto sm:h-9 sm:px-2.5 rounded-full hover:bg-white/10 flex items-center justify-center sm:justify-start gap-1 transition text-xs font-bold text-slate-200 cursor-pointer"
            >
              <Languages className="hidden sm:block w-4 h-4" />
              <span className="sm:hidden text-[10px]">{language === 'bn' ? 'BN' : 'EN'}</span>
              <span className="hidden sm:inline">{language === 'bn' ? 'English' : 'বাংলা'}</span>
            </button>

            <Link
              to="/compare"
              className="relative hidden sm:flex w-9 h-9 rounded-full hover:bg-white/10 items-center justify-center transition text-slate-300 hover:text-white"
              title={t('Compare Products')}
              aria-label={t('Compare Products')}
            >
              <GitCompare className="w-4 h-4" />
              {compareList.length > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#E8502A] text-white text-[9px] font-bold flex items-center justify-center">
                  {compareList.length}
                </span>
              )}
            </Link>

            <button
              onClick={toggleTheme}
              title={t(theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode')}
              className="w-10 h-10 sm:w-9 sm:h-9 rounded-full hover:bg-white/10 flex items-center justify-center transition text-slate-300 hover:text-white cursor-pointer"
              aria-label={t('Toggle dark mode')}
            >
              {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4" />}
            </button>

            <Link
              to={user?.role === 'admin' ? '/admin' : '/account'}
              className="h-10 w-10 lg:w-auto lg:px-2.5 rounded-full hover:bg-white/10 flex items-center justify-center lg:justify-start gap-1.5 transition text-xs font-medium text-slate-200 hover:text-white"
              title={user ? user.name : t('Account')}
            >
              {user?.role === 'admin' ? (
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
              ) : (
                <User className="w-4 h-4" />
              )}
              <span className="hidden lg:inline max-w-[78px] truncate">
                {user ? user.name.split(' ')[0] : t('Sign In')}
              </span>
            </Link>

            <button
              onClick={() => setCartOpen(true)}
              className="relative w-10 h-10 sm:w-9 sm:h-9 rounded-full bg-white/10 hover:bg-[#E8502A] flex items-center justify-center transition cursor-pointer"
              aria-label={t('Open Cart')}
            >
              <ShoppingBag className="w-4 h-4" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E8502A] ring-2 ring-[#080D16] text-white text-[9px] font-bold flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="sm:hidden px-3 pb-3.5">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t('Search products, brands...')}
              className="w-full h-9 pl-10 pr-4 rounded-full bg-white/[0.09] text-white placeholder:text-slate-400 text-xs outline-none ring-1 ring-white/10"
            />
          </form>
        </div>
      </div>

      {/* Clean Minimal Category Bar with ALL 16 Categories Mega-Menu */}
      <nav className="hidden lg:block relative z-30 glass-panel border-b border-slate-200/70 dark:border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-5 flex items-center justify-between h-11">
          <div className="flex items-center gap-2">
            {/* All 16 Categories Mega Panel (Click + Hover) */}
            <div ref={allCatsRef} className="relative group shrink-0">
              <button
                type="button"
                onClick={() => setAllCatsOpen((o) => !o)}
                className="h-8 px-3.5 rounded-full bg-[#0B1220] dark:bg-white text-white dark:text-[#0B1220] text-[12px] font-semibold flex items-center gap-1.5 cursor-pointer hover:bg-[#E8502A] dark:hover:bg-[#E8502A] dark:hover:text-white transition whitespace-nowrap"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>{t('All Categories')}</span>
                <ChevronDown
                  className={`w-3 h-3 opacity-80 transition-transform duration-200 ${
                    allCatsOpen ? 'rotate-180' : 'group-hover:rotate-180'
                  }`}
                />
              </button>

              <div
                className={`transition-all duration-150 absolute left-0 top-full pt-2 z-50 ${
                  allCatsOpen
                    ? 'visible opacity-100 translate-y-0'
                    : 'invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0'
                }`}
              >
                <div className="w-[820px] max-w-[92vw] bg-white dark:bg-[#0B111C] rounded-3xl shadow-2xl shadow-slate-950/15 dark:shadow-black/60 border border-slate-200/80 dark:border-white/10 p-5 grid grid-cols-4 gap-2 max-h-[75vh] overflow-y-auto">
                  {categories.map((cat) => (
                    <div key={cat.name} className="p-2.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-white/[0.04] transition">
                      <Link
                        to={`/products?category=${encodeURIComponent(cat.name)}`}
                        onClick={() => setAllCatsOpen(false)}
                        className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white hover:text-[#E8502A] transition"
                      >
                        <cat.icon className="w-3.5 h-3.5 text-[#E8502A] shrink-0" />
                        <span className="truncate">{cat.name}</span>
                      </Link>
                      <div className="mt-1.5 pl-5 space-y-1">
                        {cat.subs.slice(0, 3).map((sub) => (
                          <Link
                            key={sub}
                            to={`/products?category=${encodeURIComponent(cat.name)}&subCategory=${encodeURIComponent(sub)}`}
                            onClick={() => setAllCatsOpen(false)}
                            className="block text-[11px] text-slate-500 dark:text-slate-400 hover:text-slate-950 dark:hover:text-white truncate transition"
                          >
                            {sub}
                          </Link>
                        ))}
                        {cat.subs.length > 3 && (
                          <Link
                            to={`/products?category=${encodeURIComponent(cat.name)}`}
                            onClick={() => setAllCatsOpen(false)}
                            className="block text-[10.5px] font-semibold text-[#E8502A] hover:underline"
                          >
                            +{cat.subs.length - 3} more
                          </Link>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Primary Category Links (NO overflow clipping!) */}
            <ul className="flex items-center gap-0.5">
              {primaryNav.map((cat, idx) => (
                <li
                  key={cat.name}
                  className={`relative group shrink-0 ${idx >= 6 ? 'hidden xl:block' : ''}`}
                >
                  <Link
                    to={`/products?category=${encodeURIComponent(cat.name)}`}
                    className="px-3 py-2 text-[12.5px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white flex items-center gap-1 transition relative whitespace-nowrap"
                  >
                    {cat.short}
                    <ChevronDown className="w-3 h-3 opacity-45 group-hover:rotate-180 transition-transform duration-200" />
                    <span className="absolute bottom-0 left-3 right-3 h-[2px] rounded-full bg-[#E8502A] scale-x-0 group-hover:scale-x-100 transition-transform origin-left" />
                  </Link>

                  {/* Unclipped Dropdown */}
                  <div className="invisible opacity-0 translate-y-1 group-hover:visible group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-150 absolute left-0 top-full pt-1.5 z-50">
                    <div className="w-56 bg-white dark:bg-[#0B111C] rounded-2xl shadow-xl shadow-slate-950/15 dark:shadow-black/60 border border-slate-200/80 dark:border-white/10 p-2 max-h-80 overflow-y-auto">
                      <Link
                        to={`/products?category=${encodeURIComponent(cat.name)}`}
                        className="flex items-center justify-between px-3 py-2 rounded-xl text-xs font-semibold text-[#E8502A] hover:bg-orange-50 dark:hover:bg-white/5"
                      >
                        <span>All {cat.name}</span>
                        <ArrowRight className="w-3 h-3" />
                      </Link>
                      <div className="my-1 border-t border-slate-100 dark:border-white/5" />
                      {cat.subs.map((sub) => (
                        <Link
                          key={sub}
                          to={`/products?category=${encodeURIComponent(cat.name)}&subCategory=${encodeURIComponent(sub)}`}
                          className="block px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-950 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-white/5 transition"
                        >
                          {sub}
                        </Link>
                      ))}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex items-center gap-3 text-xs font-medium shrink-0 ml-2">
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20 font-semibold hover:bg-emerald-500/20 transition whitespace-nowrap"
              >
                Admin Console
              </Link>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-white dark:bg-[#0B111C] border-b border-slate-200 dark:border-white/10 px-5 py-4 space-y-3 shadow-2xl max-h-[75vh] overflow-y-auto">
          <div className="text-[10.5px] font-semibold uppercase tracking-wider text-slate-400">
            {t('All Categories')} ({categories.length})
          </div>
          <div className="grid grid-cols-2 gap-2">
            {categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/products?category=${encodeURIComponent(cat.name)}`}
                onClick={() => setMobileMenuOpen(false)}
                className="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-white/5 text-xs font-semibold text-slate-800 dark:text-slate-100 hover:text-[#E8502A] flex items-center gap-2"
              >
                <cat.icon className="w-3.5 h-3.5 text-[#E8502A] shrink-0" />
                <span className="truncate">{cat.name}</span>
              </Link>
            ))}
          </div>
          <div className="pt-3 border-t border-slate-100 dark:border-white/5 flex flex-wrap gap-2">
            <Link
              to="/pc-builder"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 text-xs font-medium"
            >
              PC Builder
            </Link>
            <Link
              to="/compare"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 text-xs font-medium"
            >
              Compare Products
            </Link>
            <Link
              to="/offers"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 text-xs font-medium"
            >
              Offers
            </Link>
            <Link
              to="/track-order"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 text-xs font-medium"
            >
              Track Order
            </Link>
            <Link
              to="/branches"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 text-xs font-medium"
            >
              Showrooms
            </Link>
            <Link
              to="/account"
              onClick={() => setMobileMenuOpen(false)}
              className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-white/5 text-xs font-medium"
            >
              Account
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
