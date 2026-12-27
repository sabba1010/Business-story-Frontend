import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ShoppingCart,
  Zap,
  GitCompare,
  Heart,
  ShieldCheck,
  Truck,
  Star,
  ChevronRight,
  CheckCircle2,
  MessageSquare,
  Calculator,
  Plus,
  Minus,
  BadgeCheck,
  Lock,
} from 'lucide-react';
import api from '../api/client';
import { useApp } from '../context/AppContext';
import { formatBDT, calcMonthlyEMI, getStatusBadgeClass } from '../utils/format';
import ProductImage from '../components/ProductImage';
import ProductCard from '../components/ProductCard';
import SEO, { buildProductJsonLd, getProductCanonicalUrl, getProductOgImage } from '../components/SEO';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { addToCart, addToCompare, compareList, toggleWishlist, wishlistIds, user, showToast, t } = useApp();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [qty, setQty] = useState(1);
  const [emiMonths, setEmiMonths] = useState(12);
  const [activeTab, setActiveTab] = useState(() => searchParams.get('tab') || 'specs');

  // Review eligibility & Q&A forms
  const [reviewEligibility, setReviewEligibility] = useState({ canReview: false, reason: 'loading' });
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [questionForm, setQuestionForm] = useState({ userName: user?.name || '', question: '' });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam && ['specs', 'desc', 'qa', 'reviews'].includes(tabParam)) {
      setActiveTab(tabParam);
    }
  }, [searchParams]);

  useEffect(() => {
    if (user?.name) {
      setQuestionForm((f) => (f.userName ? f : { ...f, userName: user.name }));
    }
  }, [user]);

  useEffect(() => {
    if (!slug) return;
    api
      .get(`/products/${slug}/review-eligibility`)
      .then((res) => setReviewEligibility(res.data))
      .catch(() => setReviewEligibility({ canReview: false, reason: user ? 'not_purchased' : 'not_logged_in' }));
  }, [slug, user]);

  useEffect(() => {
    setLoading(true);
    setActiveImage(0);
    setQty(1);
    api
      .get(`/products/${slug}`)
      .then((res) => {
        setProduct(res.data.product);
        setRelated(res.data.related || []);
      })
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [slug]);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-10">
        <div className="h-96 rounded-3xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-extrabold mb-2">{t('Product Not Found')}</h1>
        <Link to="/products" className="text-[#EF4A23] font-bold hover:underline">
          ← {t('Return to Store Catalog')}
        </Link>
      </div>
    );
  }

  const isCompared = compareList.some((p) => p.slug === product.slug);
  const isWishlisted = wishlistIds.includes(product._id);
  const savings = (product.regularPrice || 0) - product.price;

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post(`/products/${product.slug}/reviews`, reviewForm);
      setProduct(res.data.product);
      setReviewForm({ rating: 5, comment: '' });
      setReviewEligibility({ canReview: false, reason: 'already_reviewed' });
      showToast('Thank you! Your verified review has been published.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit review', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleQuestionSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await api.post(`/products/${product.slug}/questions`, questionForm);
      setProduct(res.data.product);
      setQuestionForm({ userName: user?.name || '', question: '' });
      showToast('Question posted! Our tech specialist will reply shortly.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to post question', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const pageUrl = getProductCanonicalUrl(product);
  const seoTitle = product.seo?.metaTitle || `${product.name} Price in Bangladesh | Business Story BD`;
  const seoDesc =
    product.seo?.metaDescription ||
    `Buy ${product.name} at ${formatBDT(product.price)} in Bangladesh from Business Story BD. ${(product.keyFeatures || []).slice(0, 2).join('. ')} ${product.warranty}.`;
  const seoImage = getProductOgImage(product);
  const seoImageAlt = product.seo?.imageAlt || `${product.name} Price in Bangladesh - Business Story BD`;
  const socialAvailability = product.status === 'In Stock'
    ? 'instock'
    : product.status === 'Pre-Order' || product.status === 'Up Coming'
      ? 'preorder'
      : 'oos';
  const productJsonLd = buildProductJsonLd(product, pageUrl);

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">
      <SEO
        title={seoTitle}
        description={seoDesc}
        keywords={
          product.seo?.metaKeywords || [
            product.name,
            `${product.name} price in bd`,
            product.brand,
            product.category,
            'Business Story BD',
          ]
        }
        canonical={pageUrl}
        image={seoImage}
        imageAlt={seoImageAlt}
        type="product"
        robots={product.seo?.robots || 'index, follow, max-image-preview:large'}
        price={product.price}
        currency="BDT"
        availability={socialAvailability}
        sku={product.sku}
        jsonLd={productJsonLd}
      />
      {/* Breadcrumb */}
      <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
        <Link to="/" className="hover:text-[#EF4A23]">{t('Home')}</Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link to={`/products?category=${encodeURIComponent(product.category)}`} className="hover:text-[#EF4A23]">
          {product.category}
        </Link>
        {product.subCategory && (
          <>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              to={`/products?category=${encodeURIComponent(product.category)}&subCategory=${encodeURIComponent(
                product.subCategory
              )}`}
              className="hover:text-[#EF4A23]"
            >
              {product.subCategory}
            </Link>
          </>
        )}
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-slate-900 dark:text-white font-semibold truncate max-w-xs">{product.name}</span>
      </div>

      {/* Main Product Showcase */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl p-5 md:p-8 border border-slate-200 dark:border-slate-800 shadow-xs grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Image Gallery */}
        <div className="lg:col-span-5 space-y-3">
          <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
            <ProductImage
              src={product.images?.[activeImage]}
              alt={product.seo?.imageAlt || product.name}
              category={product.subCategory}
              className="w-full h-full object-cover"
            />
          </div>
          {product.images?.length > 1 && (
            <div className="flex gap-2.5">
              {product.images.map((img, i) => (
                <button
                  key={i}
                  onClick={() => setActiveImage(i)}
                  className={`w-16 h-16 rounded-xl overflow-hidden border-2 cursor-pointer transition ${
                    activeImage === i ? 'border-[#EF4A23]' : 'border-slate-200 dark:border-slate-700 opacity-70'
                  }`}
                >
                  <ProductImage src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right Info Column */}
        <div className="lg:col-span-7 space-y-5">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
              {product.name}
            </h1>

            {/* Classic Star Tech Pill Metadata Row */}
            <div className="flex flex-wrap items-center gap-2 mt-3 text-xs">
              <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
                Price: <strong className="text-[#EF4A23]">{formatBDT(product.price)}</strong>
              </span>
              {savings > 0 && (
                <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
                  Regular: <span className="line-through text-slate-400">{formatBDT(product.regularPrice)}</span>
                </span>
              )}
              <span className={`px-3 py-1 rounded-full font-bold border ${getStatusBadgeClass(product.status)}`}>
                {product.status} ({product.stock} pcs)
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
                Code: <strong>{product.sku}</strong>
              </span>
              <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 font-semibold">
                Brand: <strong>{product.brand}</strong>
              </span>
            </div>
          </div>

          {/* Key Features */}
          {product.keyFeatures?.length > 0 && (
            <div className="space-y-1.5">
              <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">{t('Key Features')}</h2>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                {product.keyFeatures.map((feat, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-[#EF4A23] mt-0.5 shrink-0" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Dual Price & Interactive 0% EMI Selector (Better than Star Tech!) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="p-4 rounded-2xl border-2 border-[#EF4A23] bg-orange-50/50 dark:bg-orange-500/10">
              <div className="text-xs font-bold text-[#EF4A23] uppercase">{t('Cash Discount Price')}</div>
              <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-0.5">
                {formatBDT(product.price)}
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Online / bKash / Nagad / Cash on Delivery
              </div>
            </div>

            <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1">
                  <Calculator className="w-3.5 h-3.5 text-indigo-500" /> 0% EMI Plan
                </span>
                <div className="flex gap-1">
                  {[3, 6, 9, 12].map((m) => (
                    <button
                      key={m}
                      onClick={() => setEmiMonths(m)}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                        emiMonths === m
                          ? 'bg-[#081621] text-white dark:bg-[#EF4A23]'
                          : 'bg-slate-200 dark:bg-slate-700'
                      }`}
                    >
                      {m}M
                    </button>
                  ))}
                </div>
              </div>
              <div className="text-xl font-extrabold text-slate-900 dark:text-white mt-1">
                {formatBDT(calcMonthlyEMI(product.regularPrice, emiMonths))}
                <span className="text-xs font-medium text-slate-500"> /month</span>
              </div>
              <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                Regular Price: {formatBDT(product.regularPrice)} (25+ BD Banks)
              </div>
            </div>
          </div>

          {/* Quantity + Action Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-2">
            <div className="inline-flex items-center rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 h-11">
              <button
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                className="px-3 hover:text-[#EF4A23] cursor-pointer"
                aria-label={t('Decrease')}
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-3 text-sm font-extrabold">{qty}</span>
              <button
                onClick={() => setQty((q) => q + 1)}
                className="px-3 hover:text-[#EF4A23] cursor-pointer"
                aria-label={t('Increase')}
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => {
                addToCart(product, qty, false);
                navigate('/checkout');
              }}
              className="flex-1 min-w-[140px] h-11 px-6 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-lg shadow-orange-500/25 transition cursor-pointer"
            >
              <Zap className="w-4 h-4" /> Buy Now
            </button>

            <button
              onClick={() => addToCart(product, qty, true)}
              className="flex-1 min-w-[140px] h-11 px-6 rounded-xl bg-[#081621] hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <ShoppingCart className="w-4 h-4" /> Add to Cart
            </button>

            <button
              onClick={() => addToCompare(product)}
              className={`h-11 px-3.5 rounded-xl border font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer ${
                isCompared
                  ? 'border-[#EF4A23] bg-orange-500/10 text-[#EF4A23]'
                  : 'border-slate-300 dark:border-slate-700 hover:border-[#EF4A23]'
              }`}
            >
              <GitCompare className="w-4 h-4" /> Compare
            </button>

            <button
              onClick={() => toggleWishlist(product)}
              className={`h-11 px-3.5 rounded-xl border transition cursor-pointer ${
                isWishlisted
                  ? 'border-rose-500 bg-rose-500/10 text-rose-500'
                  : 'border-slate-300 dark:border-slate-700 hover:text-rose-500'
              }`}
              aria-label={t('Wishlist')}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          {/* Warranty & Delivery Info */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span><strong>{t('Warranty')}:</strong> {product.warranty}</span>
            </div>
            <div className="flex items-center gap-2.5 text-slate-600 dark:text-slate-300">
              <Truck className="w-4 h-4 text-[#EF4A23] shrink-0" />
              <span><strong>{t('Delivery')}:</strong> {t('Dhaka')} ৳60 ({t('Same Day')}) • {t('Outside Dhaka')} ৳120</span>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs: Specification / Description / Q&A / Reviews */}
      <section className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden">
        <div className="flex flex-wrap border-b border-slate-200 dark:border-slate-800 px-4 pt-3 gap-2">
          {[
            { id: 'specs', label: 'Specification' },
            { id: 'desc', label: 'Description' },
            { id: 'qa', label: `Questions (${product.questions?.length || 0})` },
            { id: 'reviews', label: `Reviews (${product.reviews?.length || 0})` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2.5 text-sm font-bold rounded-t-xl border-b-2 transition cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#EF4A23] text-[#EF4A23] bg-orange-50/50 dark:bg-orange-500/10'
                  : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-6">
          {activeTab === 'specs' && (
            <div className="space-y-6">
              {product.specifications?.map((group, gi) => (
                <div key={gi}>
                  <h3 className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-extrabold text-[#EF4A23] mb-2">
                    {group.group}
                  </h3>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {group.items.map((item, ii) => (
                      <div key={ii} className="grid grid-cols-1 sm:grid-cols-3 py-2.5 px-4 text-sm">
                        <div className="text-slate-500 dark:text-slate-400 font-medium">{item.label}</div>
                        <div className="sm:col-span-2 font-semibold text-slate-900 dark:text-slate-100">{item.value}</div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
              <div>
                <h3 className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm font-extrabold text-[#EF4A23] mb-2">
                  Warranty Information
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 py-2.5 px-4 text-sm">
                  <div className="text-slate-500 dark:text-slate-400 font-medium">{t('Official Warranty')}</div>
                  <div className="sm:col-span-2 font-semibold">{product.warranty}</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'desc' && (
            <div className="prose dark:prose-invert max-w-none text-sm leading-relaxed text-slate-600 dark:text-slate-300 space-y-3">
              <h3 className="text-lg font-extrabold text-slate-900 dark:text-white">{product.name}</h3>
              <p>{product.description}</p>
              <p>
                Buy the authentic <strong>{product.name}</strong> at the best price in Bangladesh from Business Story BD (businessstorybd.com).
                Available for express home delivery across Dhaka, Chattogram, Sylhet, Khulna, Rajshahi, and all 64 districts, or instant pickup from any of our official branches.
              </p>
            </div>
          )}

          {activeTab === 'qa' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                {product.questions?.length === 0 ? (
                  <p className="text-sm text-slate-500">{t('No questions asked yet. Ask our hardware specialists anything!')}</p>
                ) : (
                  product.questions.map((q, idx) => (
                    <div key={idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900 dark:text-white">
                        <MessageSquare className="w-3.5 h-3.5 text-[#EF4A23]" />
                        <span>Q: {q.question}</span>
                      </div>
                      <div className="text-[11px] text-slate-400">Asked by {q.userName}</div>
                      {q.answer ? (
                        <div className="pl-3 border-l-2 border-emerald-500 text-xs text-slate-600 dark:text-slate-300">
                          <strong className="text-emerald-600 dark:text-emerald-400">{q.answeredBy}: </strong>
                          {q.answer}
                        </div>
                      ) : (
                        <div className="text-xs italic text-amber-600 dark:text-amber-400">
                          Awaiting answer from Business Story BD Specialist...
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleQuestionSubmit} className="lg:col-span-5 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3 h-fit">
                <h4 className="font-bold text-sm">{t('Ask a Question')}</h4>
                <input
                  type="text"
                  required
                  placeholder={t('Your Name')}
                  value={questionForm.userName}
                  onChange={(e) => setQuestionForm((f) => ({ ...f, userName: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:border-[#EF4A23]"
                />
                <textarea
                  rows={3}
                  required
                  placeholder={t('Ask about compatibility, warranty, or stock...')}
                  value={questionForm.question}
                  onChange={(e) => setQuestionForm((f) => ({ ...f, question: e.target.value }))}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:border-[#EF4A23]"
                />
                <button
                  disabled={submitting}
                  className="w-full py-2.5 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white text-xs font-bold cursor-pointer"
                >
                  Submit Question
                </button>
              </form>
            </div>
          )}

          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-7 space-y-4">
                {product.reviews?.length === 0 ? (
                  <p className="text-sm text-slate-500">
                    No verified reviews yet. Customers who purchase this product can share their experience.
                  </p>
                ) : (
                  product.reviews.map((rev, idx) => (
                    <div key={rev._id || idx} className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-sm">{rev.userName}</span>
                          {rev.verified && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                              <BadgeCheck className="w-3 h-3" /> Verified Buyer
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: rev.rating }).map((_, s) => (
                            <Star key={s} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">{rev.comment}</p>
                      {rev.createdAt && (
                        <div className="text-[10px] text-slate-400">
                          {new Date(rev.createdAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>

              <div className="lg:col-span-5 h-fit">
                {reviewEligibility.canReview ? (
                  <form onSubmit={handleReviewSubmit} className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-emerald-500/30 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-bold text-sm">{t('Write a Verified Review')}</h4>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px] font-bold">
                        <BadgeCheck className="w-3 h-3" /> Order {reviewEligibility.orderNumber}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      Reviewing as <strong className="text-slate-900 dark:text-white">{user?.name}</strong>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <span>{t('Rating')}:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          type="button"
                          key={star}
                          onClick={() => setReviewForm((f) => ({ ...f, rating: star }))}
                          className="cursor-pointer"
                        >
                          <Star
                            className={`w-5 h-5 ${
                              star <= reviewForm.rating ? 'text-amber-400 fill-amber-400' : 'text-slate-300'
                            }`}
                          />
                        </button>
                      ))}
                    </div>
                    <textarea
                      rows={3}
                      required
                      placeholder={t('Share your honest experience with this product...')}
                      value={reviewForm.comment}
                      onChange={(e) => setReviewForm((f) => ({ ...f, comment: e.target.value }))}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs outline-none focus:border-[#E8502A]"
                    />
                    <button
                      disabled={submitting}
                      className="w-full py-2.5 rounded-xl bg-[#E8502A] hover:bg-[#d3421f] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                    >
                      {submitting ? 'Publishing...' : 'Publish Verified Review'}
                    </button>
                  </form>
                ) : (
                  <div className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3 text-center">
                    <div className="w-10 h-10 rounded-xl bg-slate-200/70 dark:bg-white/10 flex items-center justify-center mx-auto">
                      {reviewEligibility.reason === 'already_reviewed' ? (
                        <BadgeCheck className="w-5 h-5 text-emerald-500" />
                      ) : (
                        <Lock className="w-5 h-5 text-slate-500 dark:text-slate-300" />
                      )}
                    </div>
                    {reviewEligibility.reason === 'already_reviewed' ? (
                      <>
                        <h4 className="font-bold text-sm">{t('Thank you for your review!')}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          You have already submitted a verified buyer review for this product.
                        </p>
                      </>
                    ) : reviewEligibility.reason === 'not_logged_in' ? (
                      <>
                        <h4 className="font-bold text-sm">{t('Verified Buyer Reviews Only')}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Please sign in to your account after purchasing this product to write a review.
                        </p>
                        <Link
                          to="/account"
                          className="inline-block px-5 py-2 rounded-full bg-[#0B1220] hover:bg-[#E8502A] dark:bg-white dark:text-[#0B1220] text-white text-xs font-semibold transition"
                        >
                          Sign In to Review
                        </Link>
                      </>
                    ) : (
                      <>
                        <h4 className="font-bold text-sm">{t('Purchase Required to Review')}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Only customers who have purchased this product from Business Story BD can submit a review.
                        </p>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section>
          <h2 className="text-xl font-extrabold mb-4">{t('Related Products')}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
