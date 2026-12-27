import { Link } from 'react-router-dom';
import { PhoneCall, MapPin, ShieldCheck, Truck, CreditCard, Zap, ArrowUpRight } from 'lucide-react';
import { useApp } from '../context/AppContext';
import BrandLogo from './BrandLogo';

export default function Footer() {
  const { t } = useApp();
  return (
    <footer className="bg-[#05080F] text-slate-400 mt-20 border-t border-white/[0.07]">
      {/* Refined Service Guarantee Row */}
      <div className="border-b border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-5 py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { icon: ShieldCheck, title: 'Official Warranty', desc: 'Authorized BD & global coverage' },
            { icon: Truck, title: 'Express Delivery', desc: 'Same-day Dhaka, 24–48h nationwide' },
            { icon: CreditCard, title: '0% EMI Available', desc: 'Up to 12 months with leading banks' },
            { icon: Zap, title: 'Pro PC Assembly', desc: 'Stress-tested builds, clean cabling' },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center shrink-0">
                <item.icon className="w-4 h-4 text-[#E8502A]" />
              </div>
              <div>
                <div className="text-[13px] font-semibold text-white">{t(item.title)}</div>
                <div className="text-xs text-slate-500 mt-0.5">{t(item.desc)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer Grid */}
      <div className="max-w-7xl mx-auto px-5 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand Column */}
        <div className="lg:col-span-4 space-y-5">
          <Link to="/" className="group inline-block">
            <BrandLogo size="lg" showTagline lightText />
          </Link>
          <p className="text-[13px] text-slate-400 leading-relaxed max-w-xs">
            Curated flagship laptops, custom-built workstations, RTX graphics cards, and creator hardware across Bangladesh.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <a
              href="tel:+8801838703850"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-white transition"
            >
              <PhoneCall className="w-3.5 h-3.5 text-[#E8502A]" />
              +880 1838-703850
            </a>
            <Link
              to="/branches"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/[0.05] hover:bg-white/[0.1] border border-white/[0.08] text-xs font-semibold text-white transition"
            >
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              {t('Showrooms')}
            </Link>
          </div>
        </div>

        {/* Shop */}
        <div className="lg:col-span-2">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white mb-4">{t('Catalog')}</h3>
          <ul className="space-y-2 text-[13px]">
            {['Laptop', 'Component', 'Monitor', 'Desktop', 'Phone', 'Camera', 'Networking', 'Accessories'].map((cat) => (
              <li key={cat}>
                <Link
                  to={`/products?category=${encodeURIComponent(cat)}`}
                  className="hover:text-white transition"
                >
                  {t(cat)}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/products" className="text-[#E8502A] hover:underline font-medium">
                {t('All 16 Categories')} →
              </Link>
            </li>
          </ul>
        </div>

        {/* Tools */}
        <div className="lg:col-span-3">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white mb-4">{t('Platform')}</h3>
          <ul className="space-y-2.5 text-[13px]">
            <li><Link to="/pc-builder" className="hover:text-white transition">{t('Custom PC Builder')}</Link></li>
            <li><Link to="/compare" className="hover:text-white transition">{t('Compare Specs')}</Link></li>
            <li><Link to="/track-order" className="hover:text-white transition">{t('Order Tracking')}</Link></li>
            <li><Link to="/offers" className="hover:text-white transition">{t('Exclusive Offers')}</Link></li>
            <li><Link to="/account" className="hover:text-white transition">{t('Account & Saved Builds')}</Link></li>
            <li><Link to="/admin" className="hover:text-white transition">{t('Admin Console')}</Link></li>
          </ul>
        </div>

        {/* Contact & Domain */}
        <div className="lg:col-span-3 space-y-4">
          <h3 className="text-xs font-semibold uppercase tracking-[0.12em] text-white mb-4">{t('Visit & Contact')}</h3>
          <div className="text-[13px] space-y-1.5 leading-relaxed">
            <p className="text-slate-300 font-medium">Business Story BD</p>
            <p>{t('House No# 57/58, Road No# 03, Block# A, Mirpur-06, Dhaka-1216, Bangladesh')}</p>
            <p>
              <a href="mailto:businessstorybd@gmail.com" className="hover:text-white transition">
                businessstorybd@gmail.com
              </a>
            </p>
            <p>{t('10AM - 8PM (Sat - Thu)')}</p>
            <a
              href="https://businessstorybd.com/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-white font-semibold hover:text-[#E8502A] transition pt-1"
            >
              businessstorybd.com <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {['bKash', 'Nagad', 'VISA', 'Mastercard', 'COD'].map((m) => (
              <span
                key={m}
                className="px-2.5 py-1 rounded-md bg-white/[0.04] text-[10.5px] font-medium text-slate-300 border border-white/[0.07]"
              >
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-5 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div>
            © {new Date().getFullYear()} <span className="text-slate-300 font-medium">Business Story BD</span>. All rights reserved.
          </div>
          <div className="flex items-center gap-4">
            <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition">
              Sitemap
            </a>
            <a href="/robots.txt" target="_blank" rel="noreferrer" className="hover:text-slate-300 transition">
              Robots
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
