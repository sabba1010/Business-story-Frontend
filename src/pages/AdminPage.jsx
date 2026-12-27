import { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  LayoutDashboard,
  Package,
  ShoppingBag,
  Users,
  MessageSquare,
  Tag,
  MapPin,
  Cpu,
  RefreshCw,
  Plus,
  Headphones,
  Megaphone,
  Layers,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../api/client';
import { ALL_CATEGORIES } from '../utils/categories';

import AdminOverview from '../components/admin/AdminOverview';
import AdminProductsTab from '../components/admin/AdminProductsTab';
import AdminProductModal from '../components/admin/AdminProductModal';
import AdminOrdersTab from '../components/admin/AdminOrdersTab';
import AdminSupportChatTab from '../components/admin/AdminSupportChatTab';
import {
  AdminUsersTab,
  AdminFeedbackTab,
  AdminCouponsTab,
  AdminBranchesTab,
  AdminPcBuildsTab,
  AdminAnnouncementsTab,
  AdminCategoriesTab,
} from '../components/admin/AdminManagementTabs';

function downloadCsv(filename, rows) {
  if (!rows || rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const csv = [
    headers.join(','),
    ...rows.map((r) =>
      headers
        .map((h) => {
          const val = r[h] === undefined || r[h] === null ? '' : String(r[h]);
          return `"${val.replace(/"/g, '""')}"`;
        })
        .join(',')
    ),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminPage() {
  const { user, showToast, categories: storefrontCategories, refreshCategories, t } = useApp();

  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(false);

  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [feedback, setFeedback] = useState({ questions: [], reviews: [] });
  const [coupons, setCoupons] = useState([]);
  const [branches, setBranches] = useState([]);
  const [announcements, setAnnouncements] = useState([]);
  const [customCategories, setCustomCategories] = useState([]);
  const [builds, setBuilds] = useState([]);

  const [productModal, setProductModal] = useState({ open: false, product: null });
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [unreadChats, setUnreadChats] = useState(0);

  const loadAllAdminData = useCallback(async () => {
    setLoading(true);
    try {
      const [anRes, prodRes, ordRes, usrRes, fbRes, cpRes, brRes, annRes, catRes, bdRes, chRes] = await Promise.all([
        api.get('/admin/analytics'),
        api.get('/products?limit=100'),
        api.get('/orders'),
        api.get('/admin/users'),
        api.get('/admin/feedback'),
        api.get('/admin/coupons'),
        api.get('/admin/branches'),
        api.get('/admin/announcements'),
        api.get('/admin/categories'),
        api.get('/admin/pc-builds'),
        api.get('/chat/admin/conversations').catch(() => ({ data: { totalUnread: 0 } })),
      ]);
      setAnalytics(anRes.data);
      setProducts(prodRes.data.products || []);
      setOrders(ordRes.data.orders || []);
      setUsers(usrRes.data.users || []);
      setFeedback({ questions: fbRes.data.questions || [], reviews: fbRes.data.reviews || [] });
      setCoupons(cpRes.data.coupons || []);
      setBranches(brRes.data.branches || []);
      setAnnouncements(annRes.data.announcements || []);
      setCustomCategories(catRes.data.categories || []);
      setBuilds(bdRes.data.builds || []);
      setUnreadChats(chRes.data.totalUnread || 0);
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to sync admin data', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    if (user?.role === 'admin') {
      loadAllAdminData();
    }
  }, [user, loadAllAdminData]);

  // Handlers
  const handleSaveProduct = async (payload, productId) => {
    try {
      if (productId) {
        await api.put(`/products/${productId}`, payload);
        showToast('Product updated in MongoDB!');
      } else {
        await api.post('/products', payload);
        showToast('New product published to store!');
      }
      await loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save product', 'error');
      throw err;
    }
  };

  const handleQuickPatchProduct = async (id, patch) => {
    try {
      await api.put(`/products/${id}`, patch);
      showToast('Inventory updated');
      await loadAllAdminData();
    } catch {
      showToast('Quick update failed', 'error');
    }
  };

  const handleDeleteProduct = async (id, name) => {
    if (!window.confirm(`Delete "${name}" permanently?`)) return;
    try {
      await api.delete(`/products/${id}`);
      showToast('Product deleted');
      await loadAllAdminData();
    } catch {
      showToast('Failed to delete product', 'error');
    }
  };

  const handleUpdateOrder = async (orderId, payload) => {
    try {
      const res = await api.put(`/orders/${orderId}/status`, payload);
      showToast(`Order updated (${res.data.order.status})`);
      await loadAllAdminData();
      return res.data.order;
    } catch {
      showToast('Order update failed', 'error');
      return null;
    }
  };

  const handleChangeUserRole = async (id, role) => {
    try {
      await api.put(`/admin/users/${id}`, { role });
      showToast(`User role changed to ${role}`);
      await loadAllAdminData();
    } catch {
      showToast('Failed to update role', 'error');
    }
  };

  const handleAnswerQuestion = async (productId, questionId, answer) => {
    if (!answer.trim()) return;
    try {
      await api.put(`/admin/products/${productId}/questions/${questionId}`, { answer });
      showToast('Answer published on Product page!');
      await loadAllAdminData();
    } catch {
      showToast('Failed to save answer', 'error');
    }
  };

  const handleDeleteQuestion = async (productId, questionId) => {
    try {
      await api.delete(`/admin/products/${productId}/questions/${questionId}`);
      showToast('Question removed');
      await loadAllAdminData();
    } catch {
      showToast('Delete failed', 'error');
    }
  };

  const handleDeleteReview = async (productId, reviewId) => {
    try {
      await api.delete(`/admin/products/${productId}/reviews/${reviewId}`);
      showToast('Review deleted & rating recalculated');
      await loadAllAdminData();
    } catch {
      showToast('Delete failed', 'error');
    }
  };

  const handleCreateCoupon = async (data) => {
    try {
      await api.post('/admin/coupons', data);
      showToast(`Coupon ${data.code} is now live!`);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create coupon', 'error');
    }
  };

  const handleToggleCoupon = async (id, active) => {
    await api.put(`/admin/coupons/${id}`, { active });
    showToast(active ? 'Coupon activated' : 'Coupon paused');
    await loadAllAdminData();
  };

  const handleDeleteCoupon = async (id) => {
    await api.delete(`/admin/coupons/${id}`);
    showToast('Coupon deleted');
    await loadAllAdminData();
  };

  const handleCreateBranch = async (data) => {
    try {
      await api.post('/admin/branches', data);
      showToast(`Branch "${data.name}" added!`);
      await loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add branch', 'error');
    }
  };

  const handleToggleBranch = async (id, active) => {
    await api.put(`/admin/branches/${id}`, { active });
    showToast(active ? 'Branch visible on storefront' : 'Branch hidden');
    await loadAllAdminData();
  };

  const handleDeleteBranch = async (id) => {
    await api.delete(`/admin/branches/${id}`);
    showToast('Branch removed');
    await loadAllAdminData();
  };

  const handleCreateAnnouncement = async (data) => {
    try {
      await api.post('/admin/announcements', data);
      showToast('Announcement published in the navbar');
      await loadAllAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to publish announcement', 'error');
    }
  };

  const handleToggleAnnouncement = async (id, active) => {
    await api.put(`/admin/announcements/${id}`, { active });
    showToast(active ? 'Announcement activated' : 'Announcement paused');
    await loadAllAdminData();
  };

  const handleDeleteAnnouncement = async (id) => {
    await api.delete(`/admin/announcements/${id}`);
    showToast('Announcement deleted');
    await loadAllAdminData();
  };

  const handleCreateCategory = async (payload) => {
    try {
      await api.post('/admin/categories', payload);
      await refreshCategories();
      await loadAllAdminData();
      showToast(`Category "${payload.name}" created`);
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create category', 'error');
      return false;
    }
  };

  const handleToggleCategory = async (id, active) => {
    try {
      await api.put(`/admin/categories/${id}`, { active });
      await refreshCategories();
      await loadAllAdminData();
      showToast(active ? 'Category is now visible in the store' : 'Category paused');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update category', 'error');
    }
  };

  const handleUpdateCategorySubCategories = async (id, subCategories, byName = false) => {
    try {
      if (byName) {
        await api.put('/admin/categories/by-name', { name: id, subCategories });
      } else {
        await api.put(`/admin/categories/${id}`, { subCategories });
      }
      await refreshCategories();
      await loadAllAdminData();
      showToast('Subcategories updated');
      return true;
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to update subcategories', 'error');
      return false;
    }
  };

  const handleDeleteCategory = async (category) => {
    if (!window.confirm(`Delete category "${category.name}"?`)) return;
    try {
      await api.delete(`/admin/categories/${category._id}`);
      await refreshCategories();
      await loadAllAdminData();
      showToast('Category deleted');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to delete category', 'error');
    }
  };

  const handleDeleteBuild = async (id) => {
    await api.delete(`/admin/pc-builds/${id}`);
    showToast('Saved build deleted');
    await loadAllAdminData();
  };

  if (!user || user.role !== 'admin') {
    return (
      <div className="max-w-md mx-auto px-4 py-16 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-[#081621] text-[#EF4A23] flex items-center justify-center mx-auto shadow-lg">
          <ShieldCheck className="w-9 h-9" />
        </div>
        <h1 className="text-2xl font-extrabold">{t('Business Story BD Admin Portal')}</h1>
        <p className="text-sm text-slate-500">
          {t('Sign in with an Admin account to manage products, product SEO, inventory, orders, coupons, and branches for businessstorybd.com.')}
        </p>
        <Link to="/account" className="inline-block px-5 py-3 rounded-xl border border-slate-300 dark:border-slate-700 font-bold text-sm">
          {t('Admin Account Login')}
        </Link>
      </div>
    );
  }

  const unansweredCount = analytics?.summary?.unansweredQuestions || 0;
  const lowStockCount = analytics?.summary?.lowStockCount || 0;

  const SIDEBAR_ITEMS = [
    { id: 'overview', label: t('Overview & Analytics'), icon: LayoutDashboard },
    { id: 'chat', label: t('Live Support Chat'), icon: Headphones, badge: unreadChats > 0 ? `${unreadChats} ${t('new')}` : undefined },
    { id: 'products', label: t('Products & Stock'), icon: Package, badge: lowStockCount > 0 ? `${lowStockCount} ${t('low')}` : products.length },
    { id: 'orders', label: t('Orders & Invoices'), icon: ShoppingBag, badge: orders.length },
    { id: 'users', label: t('Customers & Roles'), icon: Users, badge: users.length },
    { id: 'feedback', label: t('Q&A & Reviews'), icon: MessageSquare, badge: unansweredCount > 0 ? `${unansweredCount} ${t('new')}` : feedback.questions.length },
    { id: 'coupons', label: t('Offers & Coupons'), icon: Tag, badge: coupons.length },
    { id: 'branches', label: t('Store Branches'), icon: MapPin, badge: branches.length },
    { id: 'announcements', label: t('Navbar Announcements'), icon: Megaphone, badge: announcements.filter((a) => a.active).length },
    {
      id: 'categories',
      label: t('Product Categories'),
      icon: Layers,
      badge: ALL_CATEGORIES.length + customCategories.filter(
        (category) => !ALL_CATEGORIES.some((builtIn) => builtIn.name.toLowerCase() === category.name.toLowerCase())
      ).length,
    },
    { id: 'builds', label: t('Saved PC Builds'), icon: Cpu, badge: builds.length },
  ];

  return (
    <div className="max-w-[1440px] mx-auto px-4 py-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Dedicated Admin Sidebar */}
        <aside className="lg:col-span-3 xl:col-span-2.5 space-y-4">
          <div className="bg-[#081621] text-white rounded-3xl p-4 shadow-xl space-y-4 lg:sticky lg:top-28">
            <div className="flex items-center gap-2.5 px-2 pt-1">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-extrabold text-sm truncate">{t('Admin Control')}</div>
                <div className="text-[10px] text-slate-400 truncate">{user.email}</div>
              </div>
            </div>

            <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-1 lg:pb-0">
              {SIDEBAR_ITEMS.map((item) => {
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => setActiveTab(item.id)}
                    className={`shrink-0 lg:w-full px-3 py-2.5 rounded-xl text-xs font-bold flex items-center justify-between gap-2 transition cursor-pointer ${
                      active
                        ? 'bg-[#EF4A23] text-white shadow-md shadow-orange-500/25'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      <item.icon className="w-4 h-4 shrink-0" />
                      <span>{item.label}</span>
                    </span>
                    {item.badge !== undefined && (
                      <span
                        className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                          active ? 'bg-black/25 text-white' : 'bg-white/10 text-slate-300'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>

            <div className="pt-3 border-t border-white/10 grid grid-cols-2 gap-2">
              <button
                onClick={() => setProductModal({ open: true, product: null })}
                className="py-2 px-2.5 rounded-xl bg-white/10 hover:bg-[#EF4A23] text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition"
              >
                <Plus className="w-3.5 h-3.5" /> {t('Product')}
              </button>
              <button
                onClick={loadAllAdminData}
                disabled={loading}
                className="py-2 px-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer transition"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> {t('Sync')}
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="lg:col-span-9 space-y-5 min-w-0">
          {/* Header Banner */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                {SIDEBAR_ITEMS.find((i) => i.id === activeTab)?.label}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {t('Real-time MongoDB sync — all changes & SEO reflect immediately on businessstorybd.com')}
              </p>
            </div>
            <button
              onClick={() => setProductModal({ open: true, product: null })}
              className="px-4 py-2.5 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-orange-500/20 cursor-pointer"
            >
              <Plus className="w-4 h-4" /> {t('Add New Product')}
            </button>
          </div>

          {activeTab === 'overview' && (
            <AdminOverview
              analytics={analytics}
              onQuickRestock={(id, nextStock) =>
                handleQuickPatchProduct(id, { stock: nextStock, status: 'In Stock' })
              }
              onNavigateTab={setActiveTab}
              onInspectOrder={(ord) => {
                setSelectedOrder(ord);
                setActiveTab('orders');
              }}
            />
          )}

          {activeTab === 'chat' && (
            <AdminSupportChatTab onUnreadChange={setUnreadChats} />
          )}

          {activeTab === 'products' && (
            <AdminProductsTab
              products={products}
              onAddNew={() => setProductModal({ open: true, product: null })}
              onEdit={(prod) => setProductModal({ open: true, product: prod })}
              onDelete={handleDeleteProduct}
              onQuickPatch={handleQuickPatchProduct}
              onExportCsv={(list) =>
                downloadCsv(
                  'business-story-bd-products.csv',
                  list.map((p) => ({
                    SKU: p.sku,
                    Name: p.name,
                    Brand: p.brand,
                    Category: p.category,
                    SubCategory: p.subCategory,
                    PCBuilderSlot: p.pcBuilderSlot || '',
                    CashPriceBDT: p.price,
                    RegularPriceBDT: p.regularPrice,
                    Stock: p.stock,
                    Status: p.status,
                    Featured: p.featured,
                    FlashDeal: p.flashDeal,
                    Slug: p.slug,
                    MetaTitle: p.seo?.metaTitle || '',
                    MetaDescription: p.seo?.metaDescription || '',
                    MetaKeywords: (p.seo?.metaKeywords || []).join('; '),
                  }))
                )
              }
            />
          )}

          {activeTab === 'orders' && (
            <AdminOrdersTab
              orders={orders}
              selectedOrder={selectedOrder}
              onSelectOrder={setSelectedOrder}
              onUpdateOrder={handleUpdateOrder}
              onExportCsv={(list) =>
                downloadCsv(
                  'business-story-bd-orders.csv',
                  list.map((o) => ({
                    OrderNumber: o.orderNumber,
                    Date: new Date(o.createdAt).toISOString(),
                    Customer: o.customer?.name,
                    Phone: o.customer?.phone,
                    City: o.customer?.city,
                    ItemsCount: o.items?.length || 0,
                    Subtotal: o.subtotal,
                    Discount: o.discount,
                    Coupon: o.couponCode,
                    DeliveryFee: o.deliveryFee,
                    TotalBDT: o.total,
                    PaymentMethod: o.paymentMethod,
                    PaymentStatus: o.paymentStatus,
                    Status: o.status,
                  }))
                )
              }
            />
          )}

          {activeTab === 'users' && (
            <AdminUsersTab
              users={users}
              onChangeRole={handleChangeUserRole}
              onExportCsv={(list) =>
                downloadCsv(
                  'business-story-bd-customers.csv',
                  list.map((u) => ({
                    Name: u.name,
                    Email: u.email,
                    Phone: u.phone,
                    City: u.city,
                    Role: u.role,
                    Orders: u.orderCount,
                    TotalSpentBDT: u.totalSpent,
                    Joined: new Date(u.createdAt).toISOString(),
                  }))
                )
              }
            />
          )}

          {activeTab === 'feedback' && (
            <AdminFeedbackTab
              questions={feedback.questions}
              reviews={feedback.reviews}
              onAnswerQuestion={handleAnswerQuestion}
              onDeleteQuestion={handleDeleteQuestion}
              onDeleteReview={handleDeleteReview}
            />
          )}

          {activeTab === 'coupons' && (
            <AdminCouponsTab
              coupons={coupons}
              onCreate={handleCreateCoupon}
              onToggleActive={handleToggleCoupon}
              onDelete={handleDeleteCoupon}
            />
          )}

          {activeTab === 'branches' && (
            <AdminBranchesTab
              branches={branches}
              onCreate={handleCreateBranch}
              onToggleActive={handleToggleBranch}
              onDelete={handleDeleteBranch}
            />
          )}

          {activeTab === 'announcements' && (
            <AdminAnnouncementsTab
              announcements={announcements}
              onCreate={handleCreateAnnouncement}
              onToggleActive={handleToggleAnnouncement}
              onDelete={handleDeleteAnnouncement}
            />
          )}

          {activeTab === 'categories' && (
            <AdminCategoriesTab
              categories={[
                ...ALL_CATEGORIES.map((category) => {
                  const savedCategory = customCategories.find(
                    (saved) => saved.name.toLowerCase() === category.name.toLowerCase()
                  );
                  const subCategories = savedCategory?.subCategories || category.subs;
                  return {
                    ...category,
                    ...savedCategory,
                    name: category.name,
                    isBuiltIn: true,
                    subs: subCategories,
                    subCategories,
                  };
                }),
                ...customCategories.filter(
                  (saved) => !ALL_CATEGORIES.some(
                    (builtIn) => builtIn.name.toLowerCase() === saved.name.toLowerCase()
                  )
                ),
              ]}
              onCreate={handleCreateCategory}
              onToggleActive={handleToggleCategory}
              onUpdateSubCategories={handleUpdateCategorySubCategories}
              onDelete={handleDeleteCategory}
            />
          )}

          {activeTab === 'builds' && (
            <AdminPcBuildsTab builds={builds} onDelete={handleDeleteBuild} />
          )}
        </div>
      </div>

      {/* Full Star Tech Product Create / Edit Modal */}
      <AdminProductModal
        open={productModal.open}
        product={productModal.product}
        categories={storefrontCategories}
        onClose={() => setProductModal({ open: false, product: null })}
        onSave={handleSaveProduct}
      />
    </div>
  );
}
