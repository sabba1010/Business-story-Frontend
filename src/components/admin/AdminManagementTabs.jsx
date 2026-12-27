import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Download,
  Send,
  Trash2,
  Star,
  Plus,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Tag,
  Shield,
} from 'lucide-react';
import { formatBDT } from '../../utils/format';
import { useApp } from '../../context/AppContext';

function getLocalDateInputValue(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

function getDefaultCouponForm() {
  const validUntil = new Date();
  validUntil.setDate(validUntil.getDate() + 30);

  return {
    code: '',
    title: '',
    subtitle: '',
    type: 'flat',
    value: 500,
    maxDiscount: 2000,
    minOrder: 5000,
    validUntil: getLocalDateInputValue(validUntil),
    usageLimit: 0,
    badge: 'SPECIAL',
  };
}

// ==================== 1. USERS & ROLES TAB ====================
export function AdminUsersTab({ users, onChangeRole, onExportCsv }) {
  const { t } = useApp();
  const [search, setSearch] = useState('');
  const filtered = users.filter((u) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (u.name || '').toLowerCase().includes(q) ||
      (u.email || '').toLowerCase().includes(q) ||
      (u.phone || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('Search customer name, email, phone...')}
          className="flex-1 min-w-[220px] max-w-sm px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:border-[#EF4A23]"
        />
        <button
          onClick={() => onExportCsv(filtered)}
          className="px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 hover:border-[#EF4A23] text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" /> {t('Export Customers CSV')}
        </button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-x-auto">
        <table className="w-full min-w-[780px] text-left text-xs">
          <thead className="bg-slate-50 dark:bg-slate-800/60 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase">
            <tr>
              <th className="p-3.5">{t('User')}</th>
              <th className="p-3.5">{t('Contact & City')}</th>
              <th className="p-3.5">{t('Orders')}</th>
              <th className="p-3.5">{t('Total Spent')}</th>
              <th className="p-3.5">{t('Joined')}</th>
              <th className="p-3.5">{t('Role')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {filtered.map((u) => (
              <tr key={u._id}>
                <td className="p-3.5">
                  <div className="font-bold">{u.name}</div>
                  <div className="text-[11px] text-slate-400">{u.email}</div>
                </td>
                <td className="p-3.5">
                  <div>{u.phone || '—'}</div>
                  <div className="text-[11px] text-slate-400">{u.city || 'Dhaka'}</div>
                </td>
                <td className="p-3.5 font-bold">{u.orderCount || 0}</td>
                <td className="p-3.5 font-extrabold text-[#EF4A23]">{formatBDT(u.totalSpent || 0)}</td>
                <td className="p-3.5 text-slate-500">{new Date(u.createdAt).toLocaleDateString()}</td>
                <td className="p-3.5">
                  <div className="inline-flex items-center gap-1.5">
                    <Shield className={`w-3.5 h-3.5 ${u.role === 'admin' ? 'text-emerald-500' : 'text-slate-400'}`} />
                    <select
                      value={u.role}
                      onChange={(e) => onChangeRole(u._id, e.target.value)}
                      className="px-2.5 py-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 font-bold"
                    >
                      <option value="customer">{t('Customer')}</option>
                      <option value="admin">{t('Admin')}</option>
                    </select>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ==================== 2. Q&A & REVIEWS MODERATION TAB ====================
export function AdminFeedbackTab({ questions, reviews, onAnswerQuestion, onDeleteQuestion, onDeleteReview }) {
  const { t } = useApp();
  const [subTab, setSubTab] = useState('questions');
  const [drafts, setDrafts] = useState({});

  return (
    <div className="space-y-4">
      <div className="flex gap-2">
        <button
          onClick={() => setSubTab('questions')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${subTab === 'questions' ? 'bg-[#EF4A23] text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            }`}
        >
          {t('Customer Questions')} ({questions.length})
        </button>
        <button
          onClick={() => setSubTab('reviews')}
          className={`px-4 py-2 rounded-xl text-xs font-extrabold cursor-pointer ${subTab === 'reviews' ? 'bg-[#EF4A23] text-white' : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800'
            }`}
        >
          {t('Product Reviews')} ({reviews.length})
        </button>
      </div>

      {subTab === 'questions' && (
        <div className="space-y-3">
          {questions.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center text-sm text-slate-500 border border-slate-200 dark:border-slate-800">
              {t('No customer questions yet.')}
            </div>
          ) : (
            questions.map((q) => {
              const unanswered = !q.answer?.trim();
              const val = drafts[q._id] !== undefined ? drafts[q._id] : q.answer || '';
              return (
                <div
                  key={q._id}
                  className={`bg-white dark:bg-slate-900 rounded-2xl p-5 border space-y-3 ${unanswered ? 'border-amber-400 dark:border-amber-500/60' : 'border-slate-200 dark:border-slate-800'
                    }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          to={`/product/${q.productSlug}`}
                          className="text-xs font-extrabold text-[#EF4A23] hover:underline"
                        >
                          {q.productName}
                        </Link>
                        {unanswered ? (
                          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 text-[10px] font-extrabold">
                            {t('Needs Reply')}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 text-[10px] font-extrabold">
                            {t('Answered')}
                          </span>
                        )}
                      </div>
                      <div className="text-sm font-bold mt-1">{t('Q:')} {q.question}</div>
                      <div className="text-[11px] text-slate-400">{t('Asked by')} {q.userName}</div>
                    </div>
                    <button
                      onClick={() => onDeleteQuestion(q.productId, q._id)}
                      className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                      title="Delete question"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex gap-2">
                    <input
                      value={val}
                      onChange={(e) => setDrafts((d) => ({ ...d, [q._id]: e.target.value }))}
                      placeholder={t('Write official Business Story BD Specialist answer...')}
                      className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:border-[#EF4A23]"
                    />
                    <button
                      onClick={() => onAnswerQuestion(q.productId, q._id, val)}
                      className="px-4 py-2 rounded-xl bg-[#081621] hover:bg-[#EF4A23] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <Send className="w-3.5 h-3.5" /> {t('Save Answer')}
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {subTab === 'reviews' && (
        <div className="space-y-3">
          {reviews.length === 0 ? (
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center text-sm text-slate-500 border border-slate-200 dark:border-slate-800">
              {t('No product reviews yet.')}
            </div>
          ) : (
            reviews.map((r) => (
              <div
                key={r._id}
                className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex items-start justify-between gap-4"
              >
                <div className="space-y-1">
                  <Link to={`/product/${r.productSlug}`} className="text-xs font-extrabold text-[#EF4A23] hover:underline">
                    {r.productName}
                  </Link>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs">{r.userName}</span>
                    <span className="flex items-center text-amber-400">
                      {Array.from({ length: r.rating }).map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300">{r.comment}</p>
                </div>
                <button
                  onClick={() => onDeleteReview(r.productId, r._id)}
                  className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer shrink-0"
                  title="Delete review"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// ==================== 3. COUPONS & OFFERS CRUD TAB ====================
export function AdminCouponsTab({ coupons, onCreate, onToggleActive, onDelete }) {
  const { t } = useApp();
  const [form, setForm] = useState(getDefaultCouponForm);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const created = await onCreate(form);
    if (created) setForm(getDefaultCouponForm());
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      {/* Create Form */}
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3 h-fit"
      >
        <h3 className="font-extrabold text-sm flex items-center gap-1.5">
          <Tag className="w-4 h-4 text-[#EF4A23]" /> {t('Create New Offer / Coupon')}
        </h3>
        <input
          required
          placeholder={t('Coupon Code (e.g. EID2026)')}
          value={form.code}
          onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-extrabold uppercase"
        />
        <input
          required
          placeholder={t('Campaign Title')}
          value={form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
        />
        <input
          placeholder={t('Short Subtitle')}
          value={form.subtitle}
          onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <select
            value={form.type}
            onChange={(e) => {
              const type = e.target.value;
              setForm((current) => ({
                ...current,
                type,
                value: type === 'shipping' ? 0 : current.value || 500,
              }));
            }}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
          >
            <option value="flat">{t('Flat (৳)')}</option>
            <option value="percent">{t('Percent (%)')}</option>
            <option value="shipping">{t('Free Shipping')}</option>
          </select>
          {form.type !== 'shipping' && (
            <input
              type="number"
              min="0"
              max={form.type === 'percent' ? 100 : undefined}
              required
              aria-label={form.type === 'percent' ? t('Discount percent') : t('Discount amount (৳)')}
              placeholder={form.type === 'percent' ? t('Discount percent') : t('Discount amount (৳)')}
              value={form.value}
              onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
          )}
          <input
            type="number"
            min="0"
            placeholder={t('Min Order (৳)')}
            value={form.minOrder}
            onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
          {form.type === 'percent' && (
            <input
              type="number"
              min="0"
              placeholder={t('Max Discount (৳)')}
              value={form.maxDiscount}
              onChange={(e) => setForm({ ...form, maxDiscount: Number(e.target.value) })}
              className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
            />
          )}
          <input
            type="number"
            min="0"
            placeholder={t('Usage limit (0 = unlimited)')}
            value={form.usageLimit}
            onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
        </div>
        <label className="block space-y-1 text-[11px] font-bold text-slate-600 dark:text-slate-300">
          <span>{t('Coupon valid until')}</span>
          <input
            type="date"
            required
            min={getLocalDateInputValue(new Date())}
            value={form.validUntil}
            onChange={(e) => setForm({ ...form, validUntil: e.target.value })}
            className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
        </label>
        <button className="w-full py-2.5 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> {t('Publish Live Coupon')}
        </button>
      </form>

      {/* Active Coupons List */}
      <div className="lg:col-span-8 space-y-3">
        {coupons.length === 0 && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-8 border border-slate-200 dark:border-slate-800 text-center text-sm text-slate-500">
            {t('No offers yet. Create your first coupon using the form.')}
          </div>
        )}
        {coupons.map((c) => (
          <div
            key={c._id}
            className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-lg bg-[#081621] text-[#EF4A23] text-xs font-extrabold">
                  {c.code}
                </span>
                <span className="text-xs font-bold">{c.title}</span>
              </div>
              <div className="text-[11px] text-slate-500">
                {c.type === 'percent'
                  ? `${c.value}% off${c.maxDiscount > 0 ? ` (max ${formatBDT(c.maxDiscount)})` : ''}`
                  : c.type === 'shipping'
                    ? t('Free Delivery')
                    : `Flat ${formatBDT(c.value)} off`}
                {' • '}{t('Min Order')}: {formatBDT(c.minOrder)}
                {' • '}{t('Used')}: <strong>{c.usageCount || 0}{c.usageLimit > 0 ? `/${c.usageLimit}` : ` (${t('unlimited')})`}</strong>
                {' • '}{t('Coupon valid until')}: {c.validUntil || t('Not set')}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggleActive(c._id, !c.active)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${c.active
                  ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                  : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
              >
                {c.active ? t('Active') : t('Paused')}
              </button>
              <button
                onClick={() => onDelete(c._id)}
                title={t('Delete coupon')}
                className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== 4. NAVBAR ANNOUNCEMENTS ====================
export function AdminAnnouncementsTab({ announcements, onCreate, onToggleActive, onDelete }) {
  const { t } = useApp();
  const [form, setForm] = useState({
    text: '',
    link: '',
    priority: 0,
    active: true,
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onCreate(form);
    setForm({ text: '', link: '', priority: 0, active: true });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3 h-fit"
      >
        <h3 className="font-extrabold text-sm flex items-center gap-1.5">
          <Tag className="w-4 h-4 text-[#EF4A23]" /> {t('Add Navbar Announcement')}
        </h3>
        <textarea
          required
          maxLength={220}
          rows={3}
          placeholder={t('Example: Eid offer - free delivery on orders above ৳5,000')}
          value={form.text}
          onChange={(e) => setForm({ ...form, text: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs resize-none"
        />
        <input
          placeholder={t('Optional link (https://... or /offers)')}
          value={form.link}
          onChange={(e) => setForm({ ...form, link: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <input
            type="number"
            min="0"
            placeholder={t('Priority')}
            value={form.priority}
            onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
          <button
            type="button"
            onClick={() => setForm({ ...form, active: !form.active })}
            className={`px-3 py-2 rounded-xl text-xs font-bold cursor-pointer ${
              form.active
                ? 'bg-emerald-500/15 text-emerald-600'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
            }`}
          >
            {form.active ? t('Active') : t('Paused')}
          </button>
        </div>
        <button className="w-full py-2.5 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> {t('Publish to Navbar')}
        </button>
      </form>

      <div className="lg:col-span-8 space-y-3">
        {announcements.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-10 text-center text-sm text-slate-500 border border-slate-200 dark:border-slate-800">
            {t('No navbar announcements yet.')}
          </div>
        ) : (
          announcements.map((item) => (
            <div
              key={item._id}
              className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-4"
            >
              <div className="min-w-0 flex-1 space-y-1">
                <div className="text-xs font-bold break-words">{item.text}</div>
                <div className="text-[11px] text-slate-500 truncate">
                  {item.link || t('No link')} • {t('Priority')}: {item.priority || 0}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onToggleActive(item._id, !item.active)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                    item.active
                      ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                      : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
                >
                  {item.active ? t('Active') : t('Paused')}
                </button>
                <button
                  onClick={() => onDelete(item._id)}
                  className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                  title="Delete announcement"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

// ==================== 5. PRODUCT CATEGORIES ====================
export function AdminCategoriesTab({ categories, onCreate, onToggleActive, onUpdateSubCategories, onDelete }) {
  const { t } = useApp();
  const [name, setName] = useState('');
  const [existingCategoryName, setExistingCategoryName] = useState('');
  const [subCategoriesText, setSubCategoriesText] = useState('');
  const [editingCategoryId, setEditingCategoryId] = useState('');
  const [subCategoryDraft, setSubCategoryDraft] = useState([]);
  const [newSubCategory, setNewSubCategory] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    const subCategories = subCategoriesText.split('\n').map((item) => item.trim()).filter(Boolean);
    const saved = existingCategoryName
      ? await onUpdateSubCategories(existingCategoryName, subCategories, true)
      : await onCreate({ name: name.trim(), subCategories });
    if (!saved) return;
    setName('');
    setExistingCategoryName('');
    setSubCategoriesText('');
  };

  const handleExistingCategoryChange = (categoryName) => {
    setExistingCategoryName(categoryName);
    const selectedCategory = categories.find((category) => category.name === categoryName);
    setSubCategoriesText(
      selectedCategory
        ? (selectedCategory.subCategories || selectedCategory.subs || []).join('\n')
        : ''
    );
  };

  const startEditingSubCategories = (category) => {
    setEditingCategoryId(category._id);
    setSubCategoryDraft([...(category.subCategories || category.subs || [])]);
    setNewSubCategory('');
  };

  const addSubCategory = (e) => {
    e.preventDefault();
    const value = newSubCategory.trim();
    if (!value || subCategoryDraft.some((item) => item.toLowerCase() === value.toLowerCase())) return;
    setSubCategoryDraft((current) => [...current, value]);
    setNewSubCategory('');
  };

  const saveSubCategories = async (categoryId) => {
    const saved = await onUpdateSubCategories(categoryId, subCategoryDraft);
    if (saved) {
      setEditingCategoryId('');
      setSubCategoryDraft([]);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3 h-fit lg:sticky lg:top-28 self-start"
      >
        <h3 className="font-extrabold text-sm flex items-center gap-1.5">
          <Plus className="w-4 h-4 text-[#EF4A23]" /> {t('Create Product Category')}
        </h3>
        <label className="block text-xs font-bold">{t('Select Existing Category (Optional)')}</label>
        <select
          value={existingCategoryName}
          onChange={(e) => handleExistingCategoryChange(e.target.value)}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
        >
          <option value="">{t('Create a new category')}</option>
          {categories.map((category) => (
            <option key={String(category._id || category.name)} value={category.name}>
              {category.name}
            </option>
          ))}
        </select>
        {existingCategoryName ? (
          <div className="rounded-xl bg-slate-50 dark:bg-slate-800 px-3.5 py-2 text-xs font-bold">
            {t('Selected Category')}: {existingCategoryName}
          </div>
        ) : (
          <input
            required
            maxLength={50}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={t('Category name (e.g. Smart Home)')}
            className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
        )}
        <label className="block text-xs font-bold">{t('Subcategories (optional, one per line)')}</label>
        <textarea
          rows={5}
          value={subCategoriesText}
          onChange={(e) => setSubCategoriesText(e.target.value)}
          placeholder={t('Example subcategories, one per line')}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs resize-y"
        />
        <button className="w-full py-2.5 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> {existingCategoryName ? t('Update Category') : t('Create Category')}
        </button>
      </form>

      <div className="lg:col-span-8 space-y-3 lg:max-h-[calc(100vh-8rem)] lg:overflow-y-auto lg:overscroll-contain lg:pr-2">
        <h3 className="font-extrabold text-sm">{t('All Categories')} ({categories.length})</h3>
        {categories.map((category) => {
          const subCategories = category.subCategories || category.subs || [];
          const isBuiltIn = category.isBuiltIn;
          const categoryId = String(category._id || category.name);
          const isEditing = Boolean(category._id) && editingCategoryId === category._id;
          return (
            <div
              key={categoryId}
              className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 text-xs font-bold">
                    {category.name}
                    <span className="rounded-full bg-slate-100 dark:bg-slate-800 px-2 py-0.5 text-[10px] font-semibold text-slate-500">
                      {isBuiltIn ? t('Built-in') : t('Custom')}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {subCategories.length ? subCategories.join(' · ') : t('No subcategories')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {!isBuiltIn && (
                    <>
                      <button
                        onClick={() => onToggleActive(category._id, !category.active)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${
                          category.active
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                        }`}
                      >
                        {category.active ? t('Active') : t('Paused')}
                      </button>
                      <button
                        onClick={() => onDelete(category)}
                        className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                        title={t('Delete category')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </>
                  )}
                  {category._id && (
                    <button
                      onClick={() => isEditing ? setEditingCategoryId('') : startEditingSubCategories(category)}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer"
                    >
                      {isEditing ? t('Cancel') : t('Edit Subcategories')}
                    </button>
                  )}
                </div>
              </div>
              {isEditing && (
                <div className="mt-4 border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2">
                  <div className="text-xs font-bold">{t('Manage Subcategories')}</div>
                  {subCategoryDraft.map((subCategory, index) => (
                    <div key={`${subCategory}-${index}`} className="flex items-center gap-2">
                      <input
                        value={subCategory}
                        onChange={(e) => setSubCategoryDraft((current) =>
                          current.map((item, itemIndex) => itemIndex === index ? e.target.value : item)
                        )}
                        maxLength={50}
                        className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => setSubCategoryDraft((current) => current.filter((_, itemIndex) => itemIndex !== index))}
                        className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                        title={t('Remove subcategory')}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  <form onSubmit={addSubCategory} className="flex gap-2">
                    <input
                      value={newSubCategory}
                      onChange={(e) => setNewSubCategory(e.target.value)}
                      maxLength={50}
                      placeholder={t('New subcategory name')}
                      className="flex-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                    />
                    <button className="px-3 py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold cursor-pointer">
                      <Plus className="w-4 h-4" />
                    </button>
                  </form>
                  <button
                    onClick={() => saveSubCategories(category._id)}
                    className="px-4 py-2 rounded-lg bg-[#EF4A23] text-white text-xs font-bold cursor-pointer"
                  >
                    {t('Save Subcategories')}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ==================== 4. BRANCHES MANAGER TAB ====================
export function AdminBranchesTab({ branches, onCreate, onToggleActive, onDelete }) {
  const { t } = useApp();
  const [form, setForm] = useState({
    name: '',
    city: 'Dhaka',
    address: '',
    phone: '+880 1838-703850',
    hours: '10AM - 8PM (Sat - Thu)',
    badge: 'New Branch',
    servicesText: 'PC Assembly Lab, Express Pickup, Warranty Support',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    await onCreate({
      name: form.name,
      city: form.city,
      address: form.address,
      phone: form.phone,
      hours: form.hours,
      badge: form.badge,
      services: form.servicesText.split(',').map((s) => s.trim()).filter(Boolean),
    });
    setForm({
      name: '',
      city: 'Dhaka',
      address: '',
      phone: '+880 1838-703850',
      hours: '10AM - 8PM (Sat - Thu)',
      badge: 'New Branch',
      servicesText: 'PC Assembly Lab, Express Pickup, Warranty Support',
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <form
        onSubmit={handleSubmit}
        className="lg:col-span-4 bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3 h-fit"
      >
        <h3 className="font-extrabold text-sm flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-[#EF4A23]" /> {t('Add Store Branch')}
        </h3>
        <input
          required
          placeholder={t('Branch Name (e.g. Mirpur 10 Outlet)')}
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <input
            required
            placeholder={t('City')}
            value={form.city}
            onChange={(e) => setForm({ ...form, city: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
          <input
            placeholder={t('Badge')}
            value={form.badge}
            onChange={(e) => setForm({ ...form, badge: e.target.value })}
            className="px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
          />
        </div>
        <textarea
          required
          rows={2}
          placeholder={t('Full Street Address')}
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
        />
        <input
          required
          placeholder={t('Phone Number')}
          value={form.phone}
          onChange={(e) => setForm({ ...form, phone: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
        />
        <input
          placeholder={t('Hours')}
          value={form.hours}
          onChange={(e) => setForm({ ...form, hours: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
        />
        <input
          placeholder={t('Services (comma separated)')}
          value={form.servicesText}
          onChange={(e) => setForm({ ...form, servicesText: e.target.value })}
          className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
        />
        <button className="w-full py-2.5 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer">
          <Plus className="w-4 h-4" /> {t('Add Branch')}
        </button>
      </form>

      <div className="lg:col-span-8 space-y-3">
        {branches.map((b) => (
          <div
            key={b._id}
            className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 flex flex-wrap items-start justify-between gap-4"
          >
            <div className="space-y-1 flex-1 min-w-[220px]">
              <div className="flex items-center gap-2">
                <span className="font-extrabold text-sm">{b.name}</span>
                <span className="px-2 py-0.5 rounded-full bg-orange-500/10 text-[#EF4A23] text-[10px] font-bold">
                  {b.city}
                </span>
              </div>
              <div className="text-xs text-slate-500">{b.address}</div>
              <div className="text-[11px] text-slate-400">{b.phone} • {b.hours}</div>
              <div className="flex flex-wrap gap-1 pt-1">
                {(b.services || []).map((s) => (
                  <span key={s} className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-semibold">
                    <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" /> {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => onToggleActive(b._id, !b.active)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold cursor-pointer ${b.active ? 'bg-emerald-500/15 text-emerald-600' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'
                  }`}
              >
                {b.active ? t('Open') : t('Hidden')}
              </button>
              <button
                onClick={() => onDelete(b._id)}
                className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ==================== 5. SAVED PC BUILDS TAB ====================
export function AdminPcBuildsTab({ builds, onDelete }) {
  const { t } = useApp();
  if (builds.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-2xl p-12 text-center border border-slate-200 dark:border-slate-800 space-y-2">
        <p className="text-sm font-bold">{t('No saved customer PC builds yet.')}</p>
        <p className="text-xs text-slate-500">
          {t('When customers click “Save & Share” in the PC Builder, every configuration appears here.')}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {builds.map((b) => {
        const compEntries = Object.entries(b.components || {}).flatMap(([slot, val]) => {
          const list = Array.isArray(val) ? val : val ? [val] : [];
          return list.map((item, idx) => ({ key: `${slot}-${idx}`, slot, item }));
        });
        const totalUnits = compEntries.reduce((s, e) => s + (e.item?.quantity || 1), 0);
        return (
          <div
            key={b._id}
            className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#081621] text-[#EF4A23] text-xs font-extrabold">
                    {b.shareCode}
                  </span>
                  <span className="font-extrabold text-sm">{b.name}</span>
                </div>
                <div className="text-[11px] text-slate-400 mt-0.5">
                  By {b.user?.name || 'Guest Builder'} • {totalUnits} units • Est. {b.estimatedWattage}W •{' '}
                  {new Date(b.createdAt).toLocaleString()}
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-base font-extrabold text-[#EF4A23]">{formatBDT(b.totalPrice)}</div>
                <Link
                  to={`/pc-builder?build=${b.shareCode}`}
                  className="px-3 py-1.5 rounded-xl bg-[#081621] text-white text-xs font-bold flex items-center gap-1"
                >
                  Open <ExternalLink className="w-3 h-3" />
                </Link>
                <button
                  onClick={() => onDelete(b._id)}
                  className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {compEntries.map(({ key, slot, item }) => (
                <span
                  key={key}
                  className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-[11px]"
                >
                  <strong className="uppercase text-[#EF4A23]">{slot}:</strong> {item?.name}
                  {(item?.quantity || 1) > 1 ? ` × ${item.quantity}` : ''}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

