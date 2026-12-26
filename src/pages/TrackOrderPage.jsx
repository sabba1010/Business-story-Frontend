import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, CheckCircle2, Clock, Truck, Box } from 'lucide-react';
import api from '../api/client';
import { formatBDT } from '../utils/format';
import SEO from '../components/SEO';

const STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export default function TrackOrderPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get('id') || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchOrder = async (code) => {
    if (!code.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/orders/track/${encodeURIComponent(code.trim())}`);
      setOrder(res.data.order);
    } catch (err) {
      setOrder(null);
      setError(err.response?.data?.message || 'Order not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const initial = searchParams.get('id');
    if (initial) {
      setOrderId(initial);
      fetchOrder(initial);
    }
  }, [searchParams]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!orderId.trim()) return;
    setSearchParams({ id: orderId.trim().toUpperCase() });
  };

  const currentStepIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <SEO
        title="Track Your Order Live | Business Story BD"
        description="Check real-time Business Story BD (businessstorybd.com) warehouse packing, dispatch, and courier delivery status using your Order ID."
      />
      <div className="bg-gradient-to-r from-[#06101B] to-[#112842] text-white rounded-3xl p-7 text-center space-y-4">
        <PackageSearch className="w-10 h-10 text-[#F05A28] mx-auto" />
        <h1 className="text-2xl md:text-3xl font-extrabold">Live Order Tracking</h1>
        <p className="text-xs sm:text-sm text-slate-300">
          Enter your Business Story BD Order ID to check real-time warehouse &amp; courier progress.
        </p>

        <form onSubmit={handleSubmit} className="max-w-md mx-auto flex gap-2">
          <input
            type="text"
            value={orderId}
            onChange={(e) => setOrderId(e.target.value)}
            placeholder="e.g. TP-2026-10001"
            className="flex-1 px-4 py-3 rounded-xl bg-white text-slate-900 text-sm font-bold outline-none"
          />
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white font-bold text-sm cursor-pointer"
          >
            Track
          </button>
        </form>

        <div className="text-xs text-slate-400">
          Try sample demo order:{' '}
          <button
            onClick={() => setSearchParams({ id: 'TP-2026-10001' })}
            className="text-[#EF4A23] font-bold underline cursor-pointer"
          >
            TP-2026-10001
          </button>
        </div>
      </div>

      {loading && <div className="text-center py-8 text-sm text-slate-500">Checking live order status...</div>}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-500/10 border border-rose-300 dark:border-rose-500/30 text-rose-600 dark:text-rose-300 text-sm font-semibold text-center">
          {error}
        </div>
      )}

      {order && (
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 md:p-8 border border-slate-200 dark:border-slate-800 space-y-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div>
              <div className="text-xs text-slate-400 font-bold uppercase">Order ID</div>
              <div className="text-xl font-extrabold text-[#EF4A23]">{order.orderNumber}</div>
            </div>
            <div className="text-right">
              <span className="px-3.5 py-1.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-xs font-extrabold">
                Status: {order.status}
              </span>
              <div className="text-xs text-slate-500 mt-1">Total: {formatBDT(order.total)} ({order.paymentMethod})</div>
            </div>
          </div>

          {/* Progress Stepper */}
          <div className="grid grid-cols-5 gap-2">
            {STEPS.map((st, idx) => {
              const done = idx <= currentStepIdx;
              return (
                <div key={st} className="text-center space-y-1.5">
                  <div
                    className={`w-9 h-9 rounded-full mx-auto flex items-center justify-center font-bold text-xs ${
                      done
                        ? 'bg-[#EF4A23] text-white shadow-md shadow-orange-500/30'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    {done ? <CheckCircle2 className="w-5 h-5" /> : idx + 1}
                  </div>
                  <div className={`text-[11px] font-bold ${done ? 'text-slate-900 dark:text-white' : 'text-slate-400'}`}>
                    {st}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Timeline Logs */}
          <div className="space-y-3 pt-2">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Truck className="w-4 h-4 text-[#EF4A23]" /> Shipment History
            </h3>
            <div className="space-y-2.5 border-l-2 border-[#EF4A23]/40 pl-4 ml-2">
              {(order.timeline || []).slice().reverse().map((ev, idx) => (
                <div key={idx} className="text-xs space-y-0.5">
                  <div className="font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                    <span>{ev.status}</span>
                    <span className="text-[10px] font-normal text-slate-400 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(ev.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <div className="text-slate-600 dark:text-slate-300">{ev.note}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Items */}
          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2">
            <h3 className="font-bold text-sm flex items-center gap-2">
              <Box className="w-4 h-4 text-[#EF4A23]" /> Ordered Items
            </h3>
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between text-xs py-1.5">
                <span className="font-medium">{item.name} × {item.quantity}</span>
                <span className="font-bold">{formatBDT(item.price * item.quantity)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
