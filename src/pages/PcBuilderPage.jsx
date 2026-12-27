import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Cpu,
  Plus,
  Minus,
  Trash2,
  ShoppingCart,
  Share2,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Zap,
  Search,
  X,
  RotateCcw,
  Sparkles,
  Copy,
  Layers,
} from 'lucide-react';
import api from '../api/client';
import { useApp } from '../context/AppContext';
import { formatBDT, PC_BUILDER_SLOTS } from '../utils/format';
import ProductImage from '../components/ProductImage';
import SEO from '../components/SEO';

// Normalizes legacy single-object slot state & new multi-item array state seamlessly
function normalizeComponents(raw) {
  if (!raw || typeof raw !== 'object') return {};
  const result = {};
  for (const [slotKey, val] of Object.entries(raw)) {
    if (!val) continue;
    if (Array.isArray(val)) {
      const cleaned = val.filter(Boolean).map((item) => ({ ...item, quantity: Math.max(1, item.quantity || 1) }));
      if (cleaned.length > 0) result[slotKey] = cleaned;
    } else if (typeof val === 'object' && val.name) {
      result[slotKey] = [{ ...val, quantity: Math.max(1, val.quantity || 1) }];
    }
  }
  return result;
}

export default function PcBuilderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { addManyToCart, showToast, t } = useApp();

  const [selected, setSelected] = useState(() => {
    try {
      return normalizeComponents(JSON.parse(localStorage.getItem('tp_pc_build') || '{}'));
    } catch {
      return {};
    }
  });
  const [buildName, setBuildName] = useState('My Custom Business Story BD Rig');
  const [shareCode, setShareCode] = useState('');
  const [saving, setSaving] = useState(false);

  // Live in-stock product counts per PC Builder slot from MongoDB
  const [stockCounts, setStockCounts] = useState({});

  // Picker modal state: { slotKey, replaceIndex: number | null } (null = append new item!)
  const [pickerTarget, setPickerTarget] = useState(null);
  const [slotProducts, setSlotProducts] = useState([]);
  const [pickerLoading, setPickerLoading] = useState(false);
  const [pickerSearch, setPickerSearch] = useState('');
  const [pickerSort, setPickerSort] = useState('price_asc');
  const [compatOnly, setCompatOnly] = useState(true);

  useEffect(() => {
    api
      .get('/products/pc-builder/stock-counts')
      .then((res) => setStockCounts(res.data.counts || {}))
      .catch(() => {});
  }, []);

  useEffect(() => {
    localStorage.setItem('tp_pc_build', JSON.stringify(selected));
  }, [selected]);

  // Load shared build from URL ?build=TPB-XXXXX
  useEffect(() => {
    const code = searchParams.get('build');
    if (!code) return;
    api
      .get(`/pc-builds/${encodeURIComponent(code)}`)
      .then((res) => {
        const b = res.data.build;
        if (b?.components) {
          setSelected(normalizeComponents(b.components));
          setBuildName(b.name || 'Shared PC Build');
          setShareCode(b.shareCode);
          showToast(`Loaded shared build: ${b.shareCode}`);
        }
      })
      .catch(() => showToast('Could not find shared build code', 'error'));
  }, [searchParams, showToast]);

  // Fetch ONLY IN-STOCK slot products when modal opens
  useEffect(() => {
    if (!pickerTarget?.slotKey) return;
    setPickerLoading(true);
    api
      .get(`/products?pcBuilderSlot=${pickerTarget.slotKey}&inStock=true&sort=${pickerSort}&limit=100`)
      .then((res) => {
        const onlyInStock = (res.data.products || []).filter(
          (p) => p.status === 'In Stock' && (p.stock || 0) > 0
        );
        setSlotProducts(onlyInStock);
      })
      .finally(() => setPickerLoading(false));
  }, [pickerTarget, pickerSort]);

  // SMART COMPATIBILITY & WATTAGE ENGINE (Supports Multiple Items & Quantities!)
  const analysis = useMemo(() => {
    const cpus = selected.cpu || [];
    const mobos = selected.motherboard || [];
    const rams = selected.ram || [];
    const psus = selected.psu || [];

    const issues = [];
    const notices = [];

    const primaryCpu = cpus[0];
    const primaryMobo = mobos[0];

    if (primaryCpu?.compatibility?.socket && primaryMobo?.compatibility?.socket) {
      if (primaryCpu.compatibility.socket !== primaryMobo.compatibility.socket) {
        issues.push(
          `Socket Mismatch: CPU (${primaryCpu.compatibility.socket}) is NOT compatible with Motherboard (${primaryMobo.compatibility.socket}).`
        );
      }
    }

    // Check EVERY selected RAM item against Motherboard DDR type
    if (primaryMobo?.compatibility?.memoryType && rams.length > 0) {
      rams.forEach((ram, idx) => {
        if (ram.compatibility?.memoryType && ram.compatibility.memoryType !== primaryMobo.compatibility.memoryType) {
          issues.push(
            `Memory Mismatch (RAM #${idx + 1}): Motherboard supports ${primaryMobo.compatibility.memoryType}, but "${ram.name}" is ${ram.compatibility.memoryType}.`
          );
        }
      });
    }

    // Warn if mixing DDR4 & DDR5 sticks together
    const ramTypes = new Set(rams.map((r) => r.compatibility?.memoryType).filter(Boolean));
    if (ramTypes.size > 1) {
      issues.push('Mixed RAM Generations: Cannot combine DDR4 and DDR5 memory sticks in the same build.');
    }

    const allItems = Object.values(selected).flat().filter(Boolean);
    const totalUnits = allItems.reduce((sum, item) => sum + (item.quantity || 1), 0);
    const totalPrice = allItems.reduce((sum, item) => sum + (item.price || 0) * (item.quantity || 1), 0);
    const rawTdp = allItems.reduce(
      (sum, item) => sum + (item.compatibility?.tdp || item.tdp || 0) * (item.quantity || 1),
      0
    );
    const estimatedWattage = allItems.length > 0 ? rawTdp + 45 : 0;
    const recommendedPsu = estimatedWattage > 0 ? Math.ceil((estimatedWattage * 1.35) / 50) * 50 : 0;

    const totalPsuWattage = psus.reduce(
      (sum, p) => sum + (p.compatibility?.psuWattage || 0) * (p.quantity || 1),
      0
    );
    if (psus.length > 0 && totalPsuWattage > 0 && estimatedWattage > 0) {
      if (totalPsuWattage < estimatedWattage) {
        issues.push(
          `Insufficient PSU: Selected ${totalPsuWattage}W PSU is below estimated system load (${estimatedWattage}W).`
        );
      } else if (totalPsuWattage < recommendedPsu) {
        notices.push(
          `Tight PSU Headroom: Selected ${totalPsuWattage}W works, but ${recommendedPsu}W+ is recommended for peak efficiency.`
        );
      }
    }

    return {
      items: allItems,
      totalUnits,
      totalPrice,
      estimatedWattage,
      recommendedPsu,
      psuWattage: totalPsuWattage,
      issues,
      notices,
      isCompatible: issues.length === 0,
    };
  }, [selected]);

  // Smart compatibility filter inside picker modal
  const filteredPickerProducts = useMemo(() => {
    const slotKey = pickerTarget?.slotKey;
    return slotProducts.filter((prod) => {
      if (pickerSearch.trim()) {
        const q = pickerSearch.toLowerCase();
        if (!prod.name.toLowerCase().includes(q) && !prod.brand.toLowerCase().includes(q)) return false;
      }
      if (!compatOnly) return true;

      const cpuSocket = selected.cpu?.[0]?.compatibility?.socket;
      const moboSocket = selected.motherboard?.[0]?.compatibility?.socket;
      const moboMem = selected.motherboard?.[0]?.compatibility?.memoryType;

      if (slotKey === 'motherboard' && cpuSocket && prod.compatibility?.socket) {
        return prod.compatibility.socket === cpuSocket;
      }
      if (slotKey === 'cpu' && moboSocket && prod.compatibility?.socket) {
        return prod.compatibility.socket === moboSocket;
      }
      if (slotKey === 'ram' && moboMem && prod.compatibility?.memoryType) {
        return prod.compatibility.memoryType === moboMem;
      }
      return true;
    });
  }, [slotProducts, pickerSearch, compatOnly, pickerTarget, selected]);

  const handleSelectComponent = (prod) => {
    if (!pickerTarget) return;
    const { slotKey, replaceIndex } = pickerTarget;

    const newItem = {
      productId: prod._id,
      slug: prod.slug,
      name: prod.name,
      brand: prod.brand,
      price: prod.price,
      regularPrice: prod.regularPrice,
      maxStock: prod.stock || 1,
      quantity: 1,
      image: prod.images?.[0] || '',
      tdp: prod.compatibility?.tdp || 0,
      compatibility: prod.compatibility || {},
    };

    setSelected((prev) => {
      const existingList = [...(prev[slotKey] || [])];
      if (replaceIndex !== null && replaceIndex !== undefined) {
        existingList[replaceIndex] = { ...newItem, quantity: existingList[replaceIndex]?.quantity || 1 };
      } else {
        // If same exact product already exists in this slot, increment its quantity cleanly!
        const dupIdx = existingList.findIndex((x) => x.slug === newItem.slug);
        if (dupIdx > -1) {
          existingList[dupIdx] = {
            ...existingList[dupIdx],
            quantity: (existingList[dupIdx].quantity || 1) + 1,
          };
        } else {
          existingList.push(newItem);
        }
      }
      return { ...prev, [slotKey]: existingList };
    });

    setPickerTarget(null);
    setPickerSearch('');
  };

  const handleUpdateQty = (slotKey, index, delta) => {
    setSelected((prev) => {
      const list = [...(prev[slotKey] || [])];
      const item = list[index];
      if (!item) return prev;
      const nextQty = (item.quantity || 1) + delta;
      if (delta > 0 && item.maxStock && nextQty > item.maxStock) {
        showToast(`Only ${item.maxStock} unit(s) currently in stock`, 'error');
        return prev;
      }
      if (nextQty <= 0) {
        list.splice(index, 1);
      } else {
        list[index] = { ...item, quantity: nextQty };
      }
      const next = { ...prev };
      if (list.length === 0) delete next[slotKey];
      else next[slotKey] = list;
      return next;
    });
  };

  const handleRemoveItem = (slotKey, index) => {
    setSelected((prev) => {
      const list = [...(prev[slotKey] || [])];
      list.splice(index, 1);
      const next = { ...prev };
      if (list.length === 0) delete next[slotKey];
      else next[slotKey] = list;
      return next;
    });
  };

  const applySmartPreset = async (tier) => {
    try {
      const sort = tier === 'beast' ? 'price_desc' : 'price_asc';
      const res = await api.get(`/products?inStock=true&sort=${sort}&limit=100`);
      const all = (res.data.products || []).filter((p) => p.pcBuilderSlot && p.status === 'In Stock' && p.stock > 0);
      if (all.length === 0) {
        showToast('No in-stock PC components available yet. Add products in Admin Console.', 'error');
        return;
      }

      const next = {};
      const pick = (slotKey, predicate = () => true) =>
        all.find((p) => p.pcBuilderSlot === slotKey && predicate(p));

      const chosenCpu = pick('cpu');
      const cpuSocket = chosenCpu?.compatibility?.socket;
      const chosenMobo =
        pick('motherboard', (m) => !cpuSocket || !m.compatibility?.socket || m.compatibility.socket === cpuSocket) ||
        pick('motherboard');
      const moboMem = chosenMobo?.compatibility?.memoryType;
      const chosenRam =
        pick('ram', (r) => !moboMem || !r.compatibility?.memoryType || r.compatibility.memoryType === moboMem) ||
        pick('ram');

      const map = {
        cpu: chosenCpu,
        cooler: pick('cooler'),
        motherboard: chosenMobo,
        ram: chosenRam,
        storage: pick('storage'),
        gpu: pick('gpu'),
        psu: pick('psu'),
        casing: pick('casing'),
      };

      Object.entries(map).forEach(([slot, prod]) => {
        if (!prod) return;
        next[slot] = [
          {
            productId: prod._id,
            slug: prod.slug,
            name: prod.name,
            brand: prod.brand,
            price: prod.price,
            regularPrice: prod.regularPrice,
            maxStock: prod.stock || 1,
            quantity: 1,
            image: prod.images?.[0] || '',
            tdp: prod.compatibility?.tdp || 0,
            compatibility: prod.compatibility || {},
          },
        ];
      });

      setSelected(next);
      setBuildName(tier === 'beast' ? 'Performance In-Stock Build' : 'Budget In-Stock Build');
      showToast(`Auto-filled ${Object.keys(next).length} in-stock component(s)!`);
    } catch {
      showToast('Failed to load in-stock components', 'error');
    }
  };

  const handleSaveAndShare = async () => {
    if (analysis.items.length === 0) {
      showToast('Select at least one component before saving', 'error');
      return;
    }
    setSaving(true);
    try {
      const res = await api.post('/pc-builds', {
        name: buildName,
        components: selected,
        totalPrice: analysis.totalPrice,
        estimatedWattage: analysis.estimatedWattage,
      });
      const code = res.data.build.shareCode;
      setShareCode(code);
      setSearchParams({ build: code });
      const url = `${window.location.origin}/pc-builder?build=${code}`;
      navigator.clipboard?.writeText(url).catch(() => {});
      showToast(`Build saved (${code}) & share link copied!`);
    } catch {
      showToast('Failed to save build', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAllToCart = () => {
    if (analysis.items.length === 0) {
      showToast('Select components first', 'error');
      return;
    }
    addManyToCart(analysis.items);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
      <SEO
        title="PC Builder Bangladesh — Compatibility & Wattage Calculator | Business Story BD"
        description="Build your custom gaming or workstation PC in Bangladesh at businessstorybd.com with live socket/RAM compatibility checking, multi-RAM/SSD support & wattage estimator."
        keywords={['pc builder bangladesh', 'custom pc build bd', 'pc compatibility checker', 'business story bd']}
      />
      {/* Top Banner & Summary Bar */}
      <div className="bg-gradient-to-r from-[#081621] via-[#10253b] to-[#081621] text-white rounded-3xl p-6 md:p-7 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#EF4A23]/20 border border-[#EF4A23]/40 text-orange-300 text-xs font-extrabold">
              <Sparkles className="w-3.5 h-3.5" /> {t('MULTI-PART BUILDER • COMPATIBILITY & WATTAGE ENGINE')}
            </div>
            <h1 className="text-2xl md:text-3xl font-extrabold flex items-center gap-2.5">
              <Cpu className="w-7 h-7 text-[#EF4A23]" />
              {t('Business Story BD PC Builder')}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              {t('Add multiple RAM sticks, SSDs, dual monitors, or any multi-quantity parts with live AM5/LGA1700/DDR5 checking &')}
              <strong className="text-[#EF4A23]">PCBUILD1000</strong> discount.
            </p>
          </div>

          {/* Live Stats Box */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="px-4 py-2.5 rounded-2xl bg-white/10 border border-white/15 backdrop-blur-md">
              <div className="text-[10px] uppercase text-slate-300 font-bold">{t('Est. Wattage')}</div>
              <div className="text-lg font-extrabold flex items-center gap-1 text-amber-400">
                <Zap className="w-4 h-4 fill-current" />
                {analysis.estimatedWattage}W
              </div>
              {analysis.recommendedPsu > 0 && (
                <div className="text-[10px] text-slate-300">                {t('Rec. PSU:')} {analysis.recommendedPsu}W+</div>
              )}
            </div>

            <div className="px-5 py-2.5 rounded-2xl bg-[#EF4A23] text-white shadow-lg shadow-orange-500/30">
              <div className="text-[10px] uppercase text-orange-100 font-bold">
                {t('Total')} ({analysis.totalUnits} {t(analysis.totalUnits === 1 ? 'Unit' : 'Units')})
              </div>
              <div className="text-2xl font-extrabold">{formatBDT(analysis.totalPrice)}</div>
            </div>
          </div>
        </div>

        {/* Action Bar & 1-Click Presets */}
        <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-semibold">{t('Auto-Pick from Stock:')}</span>
            <button
              onClick={() => applySmartPreset('budget')}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold transition cursor-pointer"
            >
              {t('Budget Build')}
            </button>
            <button
              onClick={() => applySmartPreset('beast')}
              className="px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 text-xs font-semibold transition cursor-pointer"
            >
              Performance Build
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleAddAllToCart}
              className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-extrabold flex items-center gap-1.5 cursor-pointer transition"
            >
              <ShoppingCart className="w-4 h-4" /> Add All to Cart
            </button>
            <button
              onClick={handleSaveAndShare}
              disabled={saving}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
            >
              <Share2 className="w-3.5 h-3.5" /> {saving ? 'Saving...' : 'Save & Share'}
            </button>
            <button
              onClick={() => window.print()}
              className="px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
            >
              <Printer className="w-3.5 h-3.5" /> Print Quote
            </button>
            <button
              onClick={() => {
                setSelected({});
                setShareCode('');
              }}
              className="px-3 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-bold flex items-center gap-1 cursor-pointer transition"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
          </div>
        </div>
      </div>

      {/* Share Code Banner */}
      {shareCode && (
        <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-200 dark:border-indigo-500/30 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span>
            Build saved to MongoDB! Share Code:{' '}
            <strong className="text-indigo-600 dark:text-indigo-300">{shareCode}</strong>
          </span>
          <button
            onClick={() => {
              navigator.clipboard?.writeText(`${window.location.origin}/pc-builder?build=${shareCode}`);
              showToast('Shareable link copied to clipboard!');
            }}
            className="px-3 py-1 rounded-lg bg-indigo-600 text-white font-bold flex items-center gap-1 cursor-pointer"
          >
            <Copy className="w-3 h-3" /> Copy Link
          </button>
        </div>
      )}

      {/* Compatibility Status Banner */}
      <div
        className={`rounded-2xl p-4 border flex items-start gap-3 ${
          !analysis.isCompatible
            ? 'bg-rose-50 dark:bg-rose-500/10 border-rose-300 dark:border-rose-500/40 text-rose-800 dark:text-rose-200'
            : analysis.notices.length > 0
            ? 'bg-amber-50 dark:bg-amber-500/10 border-amber-300 dark:border-amber-500/40 text-amber-800 dark:text-amber-200'
            : 'bg-emerald-50 dark:bg-emerald-500/10 border-emerald-300 dark:border-emerald-500/30 text-emerald-800 dark:text-emerald-200'
        }`}
      >
        {analysis.isCompatible ? (
          <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
        )}
        <div className="text-xs space-y-1">
          <div className="font-extrabold text-sm">
            {analysis.items.length === 0
              ? 'Ready to Build — Pick any component or click a 1-Click Preset above!'
              : analysis.isCompatible
              ? 'All Selected Components Are 100% Compatible!'
              : 'Compatibility Conflict Detected — Please Review Below'}
          </div>
          {analysis.issues.map((iss, idx) => (
            <div key={idx} className="font-semibold">
              • {iss}
            </div>
          ))}
          {analysis.notices.map((n, idx) => (
            <div key={idx}>• {n}</div>
          ))}
        </div>
      </div>

      {/* Component Slots */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="px-6 py-4 bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <input
            type="text"
            value={buildName}
            onChange={(e) => setBuildName(e.target.value)}
            className="font-extrabold text-base bg-transparent outline-none border-b border-transparent focus:border-[#EF4A23] text-slate-900 dark:text-white"
          />
          <span className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
            <Layers className="w-3.5 h-3.5 text-[#EF4A23]" />
            Multiple units &amp; multi-item selection supported on every component!
          </span>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {PC_BUILDER_SLOTS.map((slot) => {
            const slotItems = selected[slot.key] || [];
            const slotUnits = slotItems.reduce((s, it) => s + (it.quantity || 1), 0);

            return (
              <div key={slot.key} className="p-4 sm:px-6 space-y-3 hover:bg-slate-50/40 dark:hover:bg-slate-800/20 transition">
                {/* Slot Row Header (when empty or when multiple items exist) */}
                {slotItems.length === 0 ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 flex-1 min-w-0">
                      <div className="w-14 h-14 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0">
                        <Cpu className="w-6 h-6 text-slate-400" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                            {slot.label}
                          </span>
                          {slot.required && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/10 text-[#E8502A]">
                              Required
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                              (stockCounts[slot.key]?.productCount || 0) > 0
                                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                                : 'bg-slate-100 dark:bg-white/5 text-slate-400'
                            }`}
                          >
                            {stockCounts[slot.key]?.productCount || 0} in stock
                          </span>
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{slot.hint}</div>
                      </div>
                    </div>
                    <button
                      onClick={() => setPickerTarget({ slotKey: slot.key, replaceIndex: null })}
                      className="px-4 py-2 rounded-xl bg-[#081621] hover:bg-[#EF4A23] dark:bg-[#EF4A23] dark:hover:bg-[#d93d18] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" /> Choose
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {/* Slot Title Bar + "+ Add Another" Button */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          {slot.label}
                        </span>
                        {slot.required && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-orange-500/10 text-[#EF4A23]">
                            Required
                          </span>
                        )}
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
                          {slotUnits} {slotUnits === 1 ? 'Unit' : 'Units'} Selected
                        </span>
                      </div>

                      <button
                        onClick={() => setPickerTarget({ slotKey: slot.key, replaceIndex: null })}
                        className="px-3 py-1 rounded-lg bg-orange-500/10 hover:bg-[#EF4A23] text-[#EF4A23] hover:text-white text-[11px] font-extrabold flex items-center gap-1 transition cursor-pointer"
                      >
                        <Plus className="w-3 h-3" /> Add Another {slot.label.split(' ')[0]}
                      </button>
                    </div>

                    {/* Each Selected Item in this Slot */}
                    <div className="space-y-2.5">
                      {slotItems.map((chosen, idx) => (
                        <div
                          key={`${chosen.slug}-${idx}`}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 rounded-2xl bg-slate-50/90 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-700/70"
                        >
                          <div className="flex items-center gap-3.5 flex-1 min-w-0">
                            <div className="relative w-12 h-12 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 overflow-hidden shrink-0">
                              <ProductImage src={chosen.image} alt={chosen.name} className="w-full h-full object-cover" />
                              {slotItems.length > 1 && (
                                <span className="absolute top-0.5 left-0.5 px-1 rounded bg-[#081621]/90 text-white text-[9px] font-extrabold">
                                  #{idx + 1}
                                </span>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="font-bold text-sm text-slate-900 dark:text-white truncate">
                                {chosen.name}
                              </div>
                              <div className="flex flex-wrap gap-2 text-[11px] text-slate-500 mt-0.5">
                                <span>{chosen.brand}</span>
                                <span>• {formatBDT(chosen.price)} each</span>
                                {chosen.compatibility?.socket && <span>• Socket {chosen.compatibility.socket}</span>}
                                {chosen.compatibility?.memoryType && <span>• {chosen.compatibility.memoryType}</span>}
                                {chosen.compatibility?.psuWattage > 0 && (
                                  <span>• {chosen.compatibility.psuWattage * (chosen.quantity || 1)}W</span>
                                )}
                                {chosen.tdp > 0 && (
                                  <span>• ~{chosen.tdp * (chosen.quantity || 1)}W TDP</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between sm:justify-end gap-2.5 shrink-0">
                            {/* Quantity Stepper (- 1 +) */}
                            <div className="inline-flex items-center rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900">
                              <button
                                onClick={() => handleUpdateQty(slot.key, idx, -1)}
                                className="p-1.5 hover:text-[#EF4A23] cursor-pointer"
                                title={t('Decrease quantity')}
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-2.5 text-xs font-extrabold">{chosen.quantity || 1}</span>
                              <button
                                onClick={() => handleUpdateQty(slot.key, idx, 1)}
                                className="p-1.5 hover:text-emerald-500 cursor-pointer"
                                title={t('Increase quantity')}
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>

                            {/* Line Total */}
                            <div className="text-right min-w-[88px]">
                              <div className="text-base font-extrabold text-[#EF4A23]">
                                {formatBDT(chosen.price * (chosen.quantity || 1))}
                              </div>
                            </div>

                            {/* Replace / Change */}
                            <button
                              onClick={() => setPickerTarget({ slotKey: slot.key, replaceIndex: idx })}
                              className="px-3 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-[#EF4A23] hover:text-[#EF4A23] text-xs font-bold transition cursor-pointer"
                            >
                              Change
                            </button>

                            {/* Remove */}
                            <button
                              onClick={() => handleRemoveItem(slot.key, idx)}
                              className="p-1.5 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 transition cursor-pointer"
                              aria-label={t('Remove component')}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Component Picker Modal */}
      {pickerTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" onClick={() => setPickerTarget(null)} />
          <div className="relative z-10 w-full max-w-3xl max-h-[85vh] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#081621] text-white flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-base">
                  {pickerTarget.replaceIndex !== null ? 'Replace ' : 'Add '}
                  {PC_BUILDER_SLOTS.find((s) => s.key === pickerTarget.slotKey)?.label}
                </h2>
                <p className="text-xs text-slate-400">
                  Official warranty stock — pick additional units or different models freely
                </p>
              </div>
              <button onClick={() => setPickerTarget(null)} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[180px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder={t('Search component or brand...')}
                  className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:border-[#EF4A23]"
                />
              </div>
              <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                <input
                  type="checkbox"
                  checked={compatOnly}
                  onChange={(e) => setCompatOnly(e.target.checked)}
                  className="accent-[#EF4A23] w-4 h-4"
                />
                Compatible Only
              </label>
              <select
                value={pickerSort}
                onChange={(e) => setPickerSort(e.target.value)}
                className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold"
              >
                <option value="price_asc">{t('Price: Low to High')}</option>
                <option value="price_desc">{t('Price: High to Low')}</option>
              </select>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {pickerLoading ? (
                <div className="py-12 text-center text-sm text-slate-400">{t('Loading official components...')}</div>
              ) : filteredPickerProducts.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <p className="text-sm font-semibold">
                    {slotProducts.length === 0
                      ? 'No in-stock products available for this slot right now.'
                      : 'No matching compatible in-stock parts found.'}
                  </p>
                  {slotProducts.length > 0 && compatOnly ? (
                    <button
                      onClick={() => setCompatOnly(false)}
                      className="text-xs font-bold text-[#E8502A] hover:underline cursor-pointer"
                    >
                      Show all in-stock components (disable compatibility filter)
                    </button>
                  ) : (
                    <p className="text-xs text-slate-500">
                      Only products marked <strong>In Stock</strong> with stock &gt; 0 appear in PC Builder.
                    </p>
                  )}
                </div>
              ) : (
                filteredPickerProducts.map((prod) => (
                  <div
                    key={prod._id}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-[#EF4A23] flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <ProductImage
                        src={prod.images?.[0]}
                        alt={prod.name}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200 dark:border-slate-700"
                      />
                      <div className="min-w-0">
                        <div className="font-bold text-sm text-slate-900 dark:text-white">{prod.name}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                          {prod.keyFeatures?.[0]}
                        </div>
                        <div className="flex flex-wrap gap-1.5 mt-1">
                          {prod.compatibility?.socket && (
                            <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 text-[10px] font-bold">
                              Socket {prod.compatibility.socket}
                            </span>
                          )}
                          {prod.compatibility?.memoryType && (
                            <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 text-[10px] font-bold">
                              {prod.compatibility.memoryType}
                            </span>
                          )}
                          {prod.compatibility?.psuWattage > 0 && (
                            <span className="px-2 py-0.5 rounded bg-amber-500/10 text-amber-600 dark:text-amber-300 text-[10px] font-bold">
                              {prod.compatibility.psuWattage}W
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:flex-col sm:items-end gap-2 shrink-0">
                      <div className="text-base font-extrabold text-[#EF4A23]">{formatBDT(prod.price)}</div>
                      <button
                        onClick={() => handleSelectComponent(prod)}
                        className="px-4 py-1.5 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white text-xs font-bold cursor-pointer"
                      >
                        {pickerTarget.replaceIndex !== null ? 'Replace Part' : 'Add Part'}
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
