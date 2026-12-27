import { useEffect, useState } from 'react';
import { MapPin, Phone, Clock, CheckCircle2 } from 'lucide-react';
import api from '../api/client';
import SEO from '../components/SEO';
import { useApp } from '../context/AppContext';

export default function BranchesPage() {
  const { t } = useApp();
  const [branches, setBranches] = useState([]);
  const [selectedCity, setSelectedCity] = useState('All');

  useEffect(() => {
    api.get('/store/branches').then((res) => setBranches(res.data.branches || []));
  }, []);

  const cities = ['All', ...Array.from(new Set(branches.map((b) => b.city)))];
  const filtered = selectedCity === 'All' ? branches : branches.filter((b) => b.city === selectedCity);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <SEO
        title="Store Branches & Locations in Bangladesh | Business Story BD"
        description={`Visit our ${branches.length} official Business Story BD showrooms across Bangladesh for demos, PC assembly, warranty support, and free pickup.`}
      />
      <div className="bg-[#06101B] text-white rounded-3xl p-7 md:p-9 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-extrabold uppercase tracking-wider text-[#F05A28]">
            {t('Nationwide Retail Network')}
          </span>
            <h1 className="text-2xl md:text-3xl font-extrabold mt-1">{t('Business Story BD Store Branches')}</h1>
          <p className="text-sm text-slate-300 mt-1">
              {t('Visit any of our')} {branches.length} {t(branches.length === 1 ? 'official showroom' : 'official showrooms')} {t('for live demos, instant PC assembly, warranty support, and free pickup.')}
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {cities.map((city) => (
            <button
              key={city}
              onClick={() => setSelectedCity(city)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                selectedCity === city
                  ? 'bg-[#EF4A23] text-white'
                  : 'bg-white/10 hover:bg-white/20 text-slate-200'
              }`}
            >
              {city === 'All' ? t('All') : city}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((branch) => (
          <div
            key={branch.id}
            className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 hover:border-[#EF4A23] transition shadow-xs space-y-3"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase text-[#EF4A23]">{t(branch.city)}</span>
                <h2 className="text-lg font-extrabold text-slate-900 dark:text-white">{branch.name}</h2>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-orange-500/10 text-[#EF4A23] text-[11px] font-extrabold shrink-0">
                {branch.badge}
              </span>
            </div>

            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div className="flex items-start gap-2">
                <MapPin className="w-4 h-4 text-[#EF4A23] shrink-0 mt-0.5" />
                <span>{branch.address}</span>
              </div>
              <div className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-sky-500 shrink-0" />
                <span className="font-semibold">{branch.phone}</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-500 shrink-0" />
                <span>{branch.hours}</span>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap gap-1.5">
              {branch.services.map((srv) => (
                <span
                  key={srv}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px] font-semibold"
                >
                  <CheckCircle2 className="w-3 h-3 text-emerald-500" />
                  {t(srv)}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
