import {
  TrendingUp,
  ShoppingBag,
  Package,
  Users,
  MessageSquareWarning,
  AlertTriangle,
  Cpu,
  Tag,
  MapPin,
  Plus,
  ArrowUpRight,
  Layers,
} from 'lucide-react';
import { formatBDT } from '../../utils/format';
import { useApp } from '../../context/AppContext';

function QuickActions({ onAddProduct, onNavigateTab }) {
  const { t } = useApp();
  const actions = [
    {
      title: 'Add a product',
      description: 'Add the product name, photo, price, and stock.',
      icon: Package,
      onClick: onAddProduct,
    },
    {
      title: 'Manage categories',
      description: 'Create a category before adding products to it.',
      icon: Layers,
      onClick: () => onNavigateTab('categories'),
    },
    {
      title: 'Check orders',
      description: 'Review new orders and update their delivery status.',
      icon: ShoppingBag,
      onClick: () => onNavigateTab('orders'),
    },
  ];

  return (
    <section className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
      <div className="mb-4">
        <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
          {t('Start with a common task')}
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          {t('Use these shortcuts to manage your store.')}
        </p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {actions.map((action) => (
          <button
            key={action.title}
            onClick={action.onClick}
            className="min-w-0 flex items-center gap-3 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700 text-left hover:border-[#EF4A23] hover:bg-orange-50/50 dark:hover:bg-slate-800 transition cursor-pointer"
          >
            <span className="w-10 h-10 shrink-0 rounded-xl bg-[#EF4A23]/10 text-[#EF4A23] flex items-center justify-center">
              <action.icon className="w-5 h-5" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-sm font-bold text-slate-900 dark:text-white">
                {t(action.title)}
              </span>
              <span className="block mt-1 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {t(action.description)}
              </span>
            </span>
            <ArrowUpRight className="w-4 h-4 shrink-0 text-slate-400" />
          </button>
        ))}
      </div>
    </section>
  );
}

export default function AdminOverview({ analytics, onQuickRestock, onNavigateTab, onInspectOrder, onAddProduct }) {
  const { t } = useApp();
  if (!analytics) {
    return (
      <div className="space-y-6">
        <QuickActions onAddProduct={onAddProduct} onNavigateTab={onNavigateTab} />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-28 rounded-2xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const { summary, statusBreakdown, paymentBreakdown, categoryBreakdown, lowStockList, recentOrders } = analytics;
  const maxCatValue = Math.max(1, ...categoryBreakdown.map((c) => c.stockValue || 0));
  const totalStatusCount = Math.max(1, Object.values(statusBreakdown).reduce((a, b) => a + b, 0));

  return (
    <div className="space-y-6">
      <QuickActions onAddProduct={onAddProduct} onNavigateTab={onNavigateTab} />

      {/* Store overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">{t('Total Revenue')}</span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <TrendingUp className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {formatBDT(summary.totalRevenue)}
          </div>
          <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-500">
            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
              Paid: {formatBDT(summary.paidRevenue)}
            </span>
            <span>•</span>
            <span>Pending: {formatBDT(summary.pendingRevenue)}</span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">{t('Orders & Avg Value')}</span>
            <div className="w-9 h-9 rounded-xl bg-orange-500/10 text-[#EF4A23] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {summary.totalOrders} Orders
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span>{t('Avg Order')}: <strong>{formatBDT(summary.avgOrderValue)}</strong></span>
            <button onClick={() => onNavigateTab('orders')} className="text-[#EF4A23] font-bold hover:underline cursor-pointer">
              Manage →
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">{t('Catalog & Inventory')}</span>
            <div className="w-9 h-9 rounded-xl bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {summary.totalProducts} Products
          </div>
          <div className="flex items-center gap-3 mt-2 text-[11px]">
            <span className="text-amber-600 dark:text-amber-400 font-semibold">
              Low Stock: {summary.lowStockCount}
            </span>
            <span className="text-rose-600 dark:text-rose-400 font-semibold">
              Out of Stock: {summary.outOfStockCount}
            </span>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">{t('Customers & Builds')}</span>
            <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-500 flex items-center justify-center">
              <Users className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {summary.totalUsers} Accounts
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span className="flex items-center gap-1">
              <Cpu className="w-3.5 h-3.5 text-[#EF4A23]" /> {summary.totalBuilds} Saved PC Builds
            </span>
            <button onClick={() => onNavigateTab('users')} className="text-sky-500 font-bold hover:underline cursor-pointer">
              Directory →
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">{t('Customer Q&A / Reviews')}</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center">
              <MessageSquareWarning className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {summary.unansweredQuestions} Pending Q&amp;A
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
            <span>{summary.totalQuestions} Questions • {summary.totalReviews} Reviews</span>
            <button onClick={() => onNavigateTab('feedback')} className="text-[#EF4A23] font-bold hover:underline cursor-pointer">
              Answer →
            </button>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase">{t('Offers & Branches')}</span>
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-500 flex items-center justify-center">
              <Tag className="w-5 h-5" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-2">
            {summary.activeCoupons} Coupons • {summary.activeBranches} Branches
          </div>
          <div className="mt-2 text-[11px] text-slate-500 flex items-center gap-3">
            <button onClick={() => onNavigateTab('coupons')} className="text-[#EF4A23] font-bold hover:underline cursor-pointer">
              Manage Coupons
            </button>
            <span>•</span>
            <button onClick={() => onNavigateTab('branches')} className="text-indigo-500 font-bold hover:underline cursor-pointer flex items-center gap-0.5">
              <MapPin className="w-3 h-3" /> Branches
            </button>
          </div>
        </div>
      </div>

      {/* Charts Row: Category Inventory Value + Order Status & Payments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <h3 className="font-extrabold text-sm mb-4">{t('Inventory Value by Category (BDT ৳)')}</h3>
          <div className="space-y-3">
            {categoryBreakdown.map((cat) => {
              const pct = Math.max(4, Math.round((cat.stockValue / maxCatValue) * 100));
              return (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold">
                      {cat.category}{' '}
                      <span className="font-normal text-slate-400">
                        ({cat.count} SKUs • {cat.stockUnits} units)
                      </span>
                    </span>
                    <span className="font-extrabold text-[#EF4A23]">{formatBDT(cat.stockValue)}</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#081621] to-[#EF4A23] dark:from-[#EF4A23] dark:to-amber-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          {/* Order Status Breakdown */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
            <h3 className="font-extrabold text-sm mb-3">{t('Orders by Status')}</h3>
            <div className="space-y-2.5">
              {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((st) => {
                const count = statusBreakdown[st] || 0;
                const pct = Math.round((count / totalStatusCount) * 100);
                return (
                  <div key={st} className="flex items-center gap-3 text-xs">
                    <span className="w-20 font-semibold text-slate-500">{st}</span>
                    <div className="flex-1 h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full rounded-full ${
                          st === 'Delivered'
                            ? 'bg-emerald-500'
                            : st === 'Cancelled'
                            ? 'bg-rose-500'
                            : st === 'Shipped'
                            ? 'bg-sky-500'
                            : 'bg-[#EF4A23]'
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="w-8 text-right font-extrabold">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Payment Method Split */}
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
            <h3 className="font-extrabold text-sm mb-3">{t('Payment Methods Breakdown')}</h3>
            <div className="grid grid-cols-2 gap-2.5">
              {['COD', 'bKash', 'Nagad', 'Card'].map((m) => {
                const info = paymentBreakdown[m] || { count: 0, amount: 0 };
                return (
                  <div
                    key={m}
                    className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700"
                  >
                    <div className="text-[11px] font-extrabold text-slate-400">{m}</div>
                    <div className="text-sm font-extrabold text-slate-900 dark:text-white mt-0.5">
                      {formatBDT(info.amount)}
                    </div>
                    <div className="text-[11px] text-slate-500">{info.count} order(s)</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Actionable Queues: Low Stock + Recent Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Low Stock Alert Queue */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-extrabold text-sm flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              Low Stock &amp; Restock Queue ({lowStockList.length})
            </h3>
            <button
              onClick={() => onNavigateTab('products')}
              className="text-xs font-bold text-[#EF4A23] hover:underline cursor-pointer"
            >
              All Products
            </button>
          </div>
          {lowStockList.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">{t('All products have healthy stock levels!')}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800 max-h-72 overflow-y-auto">
              {lowStockList.map((item) => (
                <div key={item._id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-bold truncate">{item.name}</div>
                    <div className="text-slate-400">
                      {item.sku} • {formatBDT(item.price)}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full font-extrabold ${
                        item.stock <= 0
                          ? 'bg-rose-500/15 text-rose-600'
                          : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                      }`}
                    >
                      {item.stock} left
                    </span>
                    <button
                      onClick={() => onQuickRestock(item._id, item.stock + 10)}
                      className="px-2.5 py-1 rounded-lg bg-[#081621] hover:bg-[#EF4A23] text-white font-bold flex items-center gap-1 cursor-pointer transition"
                    >
                      <Plus className="w-3 h-3" /> 10
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-extrabold text-sm">{t('Recent Orders')}</h3>
            <button
              onClick={() => onNavigateTab('orders')}
              className="text-xs font-bold text-[#EF4A23] hover:underline cursor-pointer"
            >
              View All Orders
            </button>
          </div>
          {recentOrders.length === 0 ? (
            <p className="text-xs text-slate-500 py-6 text-center">{t('No orders yet.')}</p>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {recentOrders.map((ord) => (
                <div key={ord._id} className="py-2.5 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <div className="font-extrabold text-[#EF4A23]">{ord.orderNumber}</div>
                    <div className="text-slate-500 truncate">
                      {ord.customer?.name} • {ord.customer?.city} • {ord.paymentMethod}
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5 shrink-0">
                    <div className="text-right">
                      <div className="font-extrabold">{formatBDT(ord.total)}</div>
                      <div className="text-[10px] font-bold text-slate-400">{ord.status}</div>
                    </div>
                    <button
                      onClick={() => onInspectOrder(ord)}
                      className="p-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-[#EF4A23] hover:text-white transition cursor-pointer"
                      title={t('Inspect Order')}
                    >
                      <ArrowUpRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

