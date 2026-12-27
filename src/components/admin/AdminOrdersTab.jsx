import { useState, useMemo } from 'react';
import {
  Search,
  Download,
  Eye,
  X,
  Printer,
  Truck,
  Clock,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { formatBDT } from '../../utils/format';
import { useApp } from '../../context/AppContext';

const ORDER_STATUSES = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const PAYMENT_STATUSES = ['Pending', 'Paid', 'Failed'];

export default function AdminOrdersTab({
  orders,
  selectedOrder,
  onSelectOrder,
  onUpdateOrder,
  onExportCsv,
}) {
  const { t } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [paymentFilter, setPaymentFilter] = useState('All');

  // Inside Order Detail Modal update form
  const [statusInput, setStatusInput] = useState('');
  const [paymentInput, setPaymentInput] = useState('');
  const [noteInput, setNoteInput] = useState('');
  const [updating, setUpdating] = useState(false);

  const openOrderModal = (order) => {
    onSelectOrder(order);
    setStatusInput(order.status);
    setPaymentInput(order.paymentStatus || 'Pending');
    setNoteInput('');
  };

  const filtered = useMemo(() => {
    return orders.filter((o) => {
      if (statusFilter !== 'All' && o.status !== statusFilter) return false;
      if (paymentFilter !== 'All' && o.paymentMethod !== paymentFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase();
        return (
          (o.orderNumber || '').toLowerCase().includes(q) ||
          (o.customer?.name || '').toLowerCase().includes(q) ||
          (o.customer?.phone || '').toLowerCase().includes(q) ||
          (o.customer?.city || '').toLowerCase().includes(q) ||
          (o.transactionId || '').toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, search, statusFilter, paymentFilter]);

  const handleSaveOrderUpdate = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;
    setUpdating(true);
    try {
      const updated = await onUpdateOrder(selectedOrder._id, {
        status: statusInput,
        paymentStatus: paymentInput,
        note: noteInput,
      });
      if (updated) {
        onSelectOrder(updated);
        setNoteInput('');
      }
    } finally {
      setUpdating(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative min-w-[220px] flex-1 max-w-sm">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('Search Order ID, phone, name, TrxID...')}
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:border-[#EF4A23]"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
          >
            <option value="All">{t('All Statuses')}</option>
            {ORDER_STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
          >
            <option value="All">{t('All Payments')}</option>
            {['COD', 'bKash', 'Nagad', 'Card'].map((m) => (
              <option key={m} value={m}>{m}</option>
            ))}
          </select>
        </div>

        <button
          onClick={() => onExportCsv(filtered)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-[#EF4A23] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" /> Export Orders CSV
        </button>
      </div>

      {/* Orders Table */}
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-xs">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase">
            <tr>
              <th className="p-3.5">{t('Order ID & Date')}</th>
              <th className="p-3.5">{t('Customer & City')}</th>
              <th className="p-3.5">{t('Items / Delivery')}</th>
              <th className="p-3.5">{t('Total & Coupon')}</th>
              <th className="p-3.5">{t('Payment')}</th>
              <th className="p-3.5">{t('Quick Status')}</th>
              <th className="p-3.5 text-right">{t('Invoice')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((ord) => (
              <tr key={ord._id} className="hover:bg-slate-50/60 dark:hover:bg-slate-800/30 transition">
                <td className="p-3.5">
                  <div className="font-extrabold text-[#EF4A23]">{ord.orderNumber}</div>
                  <div className="text-[11px] text-slate-400">
                    {new Date(ord.createdAt).toLocaleString()}
                  </div>
                </td>
                <td className="p-3.5">
                  <div className="font-bold">{ord.customer?.name}</div>
                  <div className="text-[11px] text-slate-400">
                    {ord.customer?.phone} • {ord.customer?.city}
                  </div>
                </td>
                <td className="p-3.5">
                  <div className="font-semibold">{ord.items?.length || 0} item(s)</div>
                  <div className="text-[11px] text-slate-400 capitalize">
                    {(ord.customer?.deliveryZone || 'inside_dhaka').replace('_', ' ')}
                  </div>
                </td>
                <td className="p-3.5">
                  <div className="font-extrabold">{formatBDT(ord.total)}</div>
                  {ord.couponCode && (
                    <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      Coupon: {ord.couponCode} (-{formatBDT(ord.discount)})
                    </div>
                  )}
                </td>
                <td className="p-3.5">
                  <div className="font-bold">{ord.paymentMethod}</div>
                  <span
                    className={`inline-block mt-0.5 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      ord.paymentStatus === 'Paid'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : ord.paymentStatus === 'Failed'
                        ? 'bg-rose-500/15 text-rose-600'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {ord.paymentStatus}
                  </span>
                </td>
                <td className="p-3.5">
                  <select
                    value={ord.status}
                    onChange={(e) => onUpdateOrder(ord._id, { status: e.target.value })}
                    className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </td>
                <td className="p-3.5 text-right">
                  <button
                    onClick={() => openOrderModal(ord)}
                    className="px-3 py-1.5 rounded-lg bg-[#081621] hover:bg-[#EF4A23] text-white font-bold inline-flex items-center gap-1 cursor-pointer transition"
                  >
                    <Eye className="w-3.5 h-3.5" /> Inspect
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="p-10 text-center text-sm text-slate-500">{t('No orders found.')}</div>
        )}
      </div>

      {/* Full Order Detail & Invoice Modal */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" onClick={() => onSelectOrder(null)} />
          <div className="relative z-10 w-full max-w-3xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#081621] text-white flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-base">Order Invoice — {selectedOrder.orderNumber}</h2>
                <p className="text-xs text-slate-400">
                  Placed on {new Date(selectedOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Invoice
                </button>
                <button onClick={() => onSelectOrder(null)} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-5 text-xs">
              {/* Customer & Delivery Info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="font-extrabold text-slate-400 uppercase text-[10px]">Customer Details</div>
                  <div className="font-extrabold text-sm">{selectedOrder.customer?.name}</div>
                  <div>Phone: <strong>{selectedOrder.customer?.phone}</strong></div>
                  {selectedOrder.customer?.email && <div>Email: {selectedOrder.customer.email}</div>}
                  <div className="flex items-start gap-1 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-[#EF4A23] shrink-0 mt-0.5" />
                    <span>{selectedOrder.customer?.address}, {selectedOrder.customer?.city}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-1">
                  <div className="font-extrabold text-slate-400 uppercase text-[10px]">Delivery &amp; Payment</div>
                  <div>Zone: <strong className="capitalize">{(selectedOrder.customer?.deliveryZone || '').replace('_', ' ')}</strong></div>
                  {selectedOrder.customer?.pickupBranch && (
                    <div>Pickup Branch: <strong>{selectedOrder.customer.pickupBranch}</strong></div>
                  )}
                  <div>Payment: <strong>{selectedOrder.paymentMethod}</strong> ({selectedOrder.paymentStatus})</div>
                  {selectedOrder.transactionId && (
                    <div>TrxID: <code className="text-[#EF4A23] font-bold">{selectedOrder.transactionId}</code></div>
                  )}
                  {selectedOrder.couponCode && (
                    <div>Coupon Applied: <strong className="text-emerald-600">{selectedOrder.couponCode}</strong></div>
                  )}
                </div>
              </div>

              {/* Items Table */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 dark:bg-slate-800 text-[10px] uppercase text-slate-500">
                    <tr>
                      <th className="p-3">Item</th>
                      <th className="p-3 text-right">Unit Price</th>
                      <th className="p-3 text-center">Qty</th>
                      <th className="p-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                    {selectedOrder.items?.map((it, i) => (
                      <tr key={i}>
                        <td className="p-3 font-bold">{it.name}</td>
                        <td className="p-3 text-right">{formatBDT(it.price)}</td>
                        <td className="p-3 text-center">{it.quantity}</td>
                        <td className="p-3 text-right font-extrabold">{formatBDT(it.price * it.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-t border-slate-200 dark:border-slate-800 space-y-1 text-right">
                  <div>Subtotal: <strong>{formatBDT(selectedOrder.subtotal)}</strong></div>
                  <div>Delivery: <strong>{formatBDT(selectedOrder.deliveryFee)}</strong></div>
                  {selectedOrder.discount > 0 && (
                    <div className="text-emerald-600">Discount: <strong>-{formatBDT(selectedOrder.discount)}</strong></div>
                  )}
                  <div className="text-base font-extrabold text-[#EF4A23] pt-1">
                    Grand Total: {formatBDT(selectedOrder.total)}
                  </div>
                </div>
              </div>

              {/* Admin Update Status + Timeline Note Form */}
              <form
                onSubmit={handleSaveOrderUpdate}
                className="p-4 rounded-2xl bg-orange-50/60 dark:bg-orange-500/10 border border-orange-200 dark:border-orange-500/30 space-y-3"
              >
                <div className="font-extrabold text-sm flex items-center gap-1.5 text-[#EF4A23]">
                  <Truck className="w-4 h-4" /> Update Order Progress &amp; Payment
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block font-bold mb-1">Order Status</label>
                    <select
                      value={statusInput}
                      onChange={(e) => setStatusInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold"
                    >
                      {ORDER_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold mb-1">Payment Status</label>
                    <select
                      value={paymentInput}
                      onChange={(e) => setPaymentInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-bold"
                    >
                      {PAYMENT_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <input
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Optional tracking note (e.g. Dispatched via Steadfast Courier #SF-88291)"
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
                />
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white font-extrabold flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {updating ? 'Updating...' : 'Save Order Update'}
                </button>
              </form>

              {/* Timeline */}
              <div className="space-y-2">
                <div className="font-extrabold text-sm">Full Order Timeline</div>
                <div className="border-l-2 border-[#EF4A23]/40 pl-4 ml-2 space-y-2.5">
                  {(selectedOrder.timeline || []).slice().reverse().map((ev, idx) => (
                    <div key={idx}>
                      <div className="font-extrabold flex items-center gap-2">
                        <span>{ev.status}</span>
                        <span className="text-[10px] font-normal text-slate-400 flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {new Date(ev.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-slate-600 dark:text-slate-300">{ev.note}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

