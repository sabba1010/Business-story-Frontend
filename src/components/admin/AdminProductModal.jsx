import { useState, useEffect, useMemo } from 'react';
import { X, Plus, Trash2, Save, Sparkles, Globe, CheckCircle2, AlertCircle, Upload } from 'lucide-react';
import ProductImage from '../ProductImage';
import api from '../../api/client';
import { ALL_CATEGORIES } from '../../utils/categories';
import { useApp } from '../../context/AppContext';

const PC_SLOTS = ['', 'cpu', 'cooler', 'motherboard', 'ram', 'storage', 'gpu', 'psu', 'casing', 'monitor', 'keyboard', 'mouse', 'ups'];
const STATUSES = ['In Stock', 'Pre-Order', 'Out of Stock', 'Up Coming'];
const ROBOTS_OPTIONS = [
  'index, follow, max-image-preview:large',
  'index, follow',
  'noindex, follow',
  'index, nofollow',
  'noindex, nofollow',
];
const AUTO_SEO_FIELDS = ['metaTitle', 'metaDescription', 'metaKeywordsText', 'canonicalUrl', 'ogImage', 'imageAlt', 'mpn'];
const MAX_SOURCE_IMAGE_BYTES = 15 * 1024 * 1024;
const MAX_COMPRESSED_IMAGE_BYTES = 1.5 * 1024 * 1024;
const MAX_PRODUCT_UPLOAD_BYTES = 4 * 1024 * 1024;
const MAX_IMAGE_DIMENSION = 1600;

const getEmbeddedImageBytes = (images) =>
  images.reduce((total, image) => {
    if (!image.startsWith('data:image/')) return total;
    const base64 = image.slice(image.indexOf(',') + 1);
    return total + Math.ceil((base64.length * 3) / 4);
  }, 0);

function readBlobAsDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(new Error('Could not read the processed image.'));
    reader.readAsDataURL(blob);
  });
}

async function compressProductImage(file) {
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
    throw new Error('Choose a JPG, PNG, or WebP image.');
  }
  if (file.size > MAX_SOURCE_IMAGE_BYTES) {
    throw new Error('The selected file is over 15 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const image = await new Promise((resolve, reject) => {
      const loadedImage = new Image();
      loadedImage.onload = () => resolve(loadedImage);
      loadedImage.onerror = () => reject(new Error('The selected file could not be opened as an image.'));
      loadedImage.src = objectUrl;
    });
    const scale = Math.min(1, MAX_IMAGE_DIMENSION / Math.max(image.naturalWidth, image.naturalHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Image processing is unavailable in this browser.');

    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.8));
    if (!blob) throw new Error('Could not compress the selected image.');
    if (blob.size > MAX_COMPRESSED_IMAGE_BYTES) {
      throw new Error('The image is still too large after compression. Choose a smaller image.');
    }

    return { dataUrl: await readBlobAsDataUrl(blob), size: blob.size };
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

const slugifyLocal = (text = '') =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');

function generateProductSeo(form, preserveSlug = false) {
  const name = form.name.trim();
  if (!name) return null;

  const category = form.category.trim();
  const subCategory = form.subCategory.trim();
  const categoryLabel = [category, subCategory].filter(Boolean).join(' / ');
  const slug = slugifyLocal(preserveSlug && form.slug ? form.slug : name);
  const priceLabel = Number(form.price) > 0 ? `৳${Number(form.price).toLocaleString('en-IN')}` : '';
  const features = form.keyFeaturesText
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 2)
    .join('. ');
  const specificationDetails = form.specifications
    .flatMap((group) => group.items.map((item) => `${item.label.trim()}: ${item.value.trim()}`))
    .filter((item) => !item.startsWith(': ') && !item.endsWith(': '))
    .slice(0, 2)
    .join('. ');
  const descriptionDetail = features || specificationDetails || form.description.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  const productLabel = form.brand && !name.toLowerCase().includes(form.brand.toLowerCase())
    ? `${form.brand} ${name}`
    : name;
  const priceTitleSuffix = ' Price in Bangladesh | Business Story BD';
  const brandTitleSuffix = ' | Business Story BD';
  const titleSuffix = name.length + priceTitleSuffix.length <= 68 ? priceTitleSuffix : brandTitleSuffix;
  const maxTitleNameLength = 68 - titleSuffix.length;
  const titlePrefix = name.slice(0, maxTitleNameLength - 3);
  const titlePrefixEnd = titlePrefix.lastIndexOf(' ');
  const titleName = name.length > maxTitleNameLength
    ? `${(titlePrefixEnd > 0 ? titlePrefix.slice(0, titlePrefixEnd) : titlePrefix).trimEnd()}...`
    : name;
  const metaTitle = `${titleName}${titleSuffix}`;
  const fullMetaDescription = `Buy ${productLabel}${priceLabel ? ` at ${priceLabel}` : ''} (${categoryLabel || 'tech product'}) in Bangladesh at a great price. ${descriptionDetail ? `${descriptionDetail}. ` : ''}${form.warranty || 'Official warranty'} and fast nationwide delivery from Business Story BD.`
    .replace(/\s+/g, ' ')
    .trim();
  const metaDescription = fullMetaDescription.length > 158
    ? `${fullMetaDescription.slice(0, 155).replace(/\s+\S*$/, '').trimEnd()}...`
    : fullMetaDescription;
  const metaKeywordsText = [
    name,
    `${name} price in Bangladesh`,
    `${name} price in BD`,
    `${form.brand} ${name}`,
    form.brand,
    subCategory,
    form.category,
    `${form.brand} ${subCategory || category} Bangladesh`,
    'Business Story BD',
  ]
    .filter(Boolean)
    .join(', ');

  return {
    slug,
    seo: {
      metaTitle,
      metaDescription,
      metaKeywordsText,
      canonicalUrl: `https://businessstorybd.com/product/${slug}`,
      imageAlt: `${name} ${categoryLabel} - Business Story BD`,
      ogImage: form.images.find((url) => url.trim() && !url.startsWith('data:image/')) || 'https://businessstorybd.com/og-business-story-bd.png',
      mpn: form.sku.trim(),
    },
  };
}

function buildInitialState(product) {
  if (!product) {
    return {
      name: '',
      slug: '',
      sku: '',
      brand: 'ASUS',
      category: 'Component',
      subCategory: 'Graphics Card',
      pcBuilderSlot: '',
      price: '',
      regularPrice: '',
      stock: 10,
      status: 'In Stock',
      badge: '',
      warranty: '3 Years Official Warranty',
      featured: false,
      flashDeal: false,
      description: '',
      images: [''],
      keyFeaturesText: '',
      specifications: [
        { group: 'Technical Specifications', items: [{ label: '', value: '' }] },
      ],
      compatibility: {
        socket: '',
        memoryType: '',
        formFactor: '',
        tdp: 0,
        psuWattage: 0,
      },
      seo: {
        metaTitle: '',
        metaDescription: '',
        metaKeywordsText: '',
        canonicalUrl: '',
        ogImage: '',
        imageAlt: '',
        robots: 'index, follow, max-image-preview:large',
        gtin: '',
        mpn: '',
      },
    };
  }

  return {
    name: product.name || '',
    slug: product.slug || '',
    sku: product.sku || '',
    brand: product.brand || '',
    category: product.category || 'Component',
    subCategory: product.subCategory || '',
    pcBuilderSlot: product.pcBuilderSlot || '',
    price: product.price ?? '',
    regularPrice: product.regularPrice ?? '',
    stock: product.stock ?? 0,
    status: product.status || 'In Stock',
    badge: product.badge || '',
    warranty: product.warranty || '3 Years Official Warranty',
    featured: Boolean(product.featured),
    flashDeal: Boolean(product.flashDeal),
    description: product.description || '',
    images: product.images?.length ? [...product.images] : [''],
    keyFeaturesText: (product.keyFeatures || []).join('\n'),
    specifications: product.specifications?.length
      ? product.specifications.map((g) => ({
        group: g.group,
        items: g.items?.length ? g.items.map((it) => ({ label: it.label, value: it.value })) : [{ label: '', value: '' }],
      }))
      : [{ group: 'Technical Specifications', items: [{ label: '', value: '' }] }],
    compatibility: {
      socket: product.compatibility?.socket || '',
      memoryType: product.compatibility?.memoryType || '',
      formFactor: product.compatibility?.formFactor || '',
      tdp: product.compatibility?.tdp || 0,
      psuWattage: product.compatibility?.psuWattage || 0,
    },
    seo: {
      metaTitle: product.seo?.metaTitle || '',
      metaDescription: product.seo?.metaDescription || '',
      metaKeywordsText: (product.seo?.metaKeywords || []).join(', '),
      canonicalUrl: product.seo?.canonicalUrl || '',
      ogImage: product.seo?.ogImage || '',
      imageAlt: product.seo?.imageAlt || '',
      robots: product.seo?.robots || 'index, follow, max-image-preview:large',
      gtin: product.seo?.gtin || '',
      mpn: product.seo?.mpn || '',
    },
  };
}

export default function AdminProductModal({ open, product, onClose, onSave, categories = ALL_CATEGORIES }) {
  const { t, showToast } = useApp();
  const [form, setForm] = useState(() => buildInitialState(product));
  const [modalTab, setModalTab] = useState('basic');
  const [saving, setSaving] = useState(false);
  const [uploadingImages, setUploadingImages] = useState(false);
  const [manualSeoFields, setManualSeoFields] = useState({});
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  useEffect(() => {
    const initialForm = buildInitialState(product);
    setForm(initialForm);
    setManualSeoFields(
      Object.fromEntries(AUTO_SEO_FIELDS.map((field) => [field, Boolean(initialForm.seo[field])]))
    );
    setSlugManuallyEdited(Boolean(initialForm.slug));
    setModalTab('basic');
  }, [product, open]);

  const isEdit = Boolean(product?._id);

  const handleImageFilesChange = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = '';
    if (files.length === 0) return;

    setUploadingImages(true);
    try {
      const uploadedImages = [];
      const errors = [];
      for (const file of files) {
        try {
          uploadedImages.push({ ...await compressProductImage(file), name: file.name });
        } catch (error) {
          errors.push(`${file.name}: ${error.message}`);
        }
      }

      let availableBytes = MAX_PRODUCT_UPLOAD_BYTES - getEmbeddedImageBytes(form.images);
      const acceptedImages = [];
      for (const image of uploadedImages) {
        if (image.size > availableBytes) {
          errors.push(`${image.name}: this product's uploaded images may not exceed 4 MB after compression.`);
          continue;
        }
        acceptedImages.push(image.dataUrl);
        availableBytes -= image.size;
      }

      if (acceptedImages.length > 0) {
        setForm((previous) => ({
          ...previous,
          images: [...previous.images.filter((url) => url.trim()), ...acceptedImages],
        }));
        showToast(`${acceptedImages.length} image${acceptedImages.length === 1 ? '' : 's'} added. Save the product to keep them.`, 'success');
      }
      if (errors.length > 0) showToast(errors.join(' '), 'error');
    } finally {
      setUploadingImages(false);
    }
  };

  useEffect(() => {
    if (!open) return;
    const generated = generateProductSeo(form, slugManuallyEdited);
    if (!generated) return;

    setForm((prev) => {
      const seo = { ...prev.seo };
      for (const field of AUTO_SEO_FIELDS) {
        if (!manualSeoFields[field]) seo[field] = generated.seo[field];
      }
      const slug = slugManuallyEdited ? prev.slug : generated.slug;
      if (slug === prev.slug && AUTO_SEO_FIELDS.every((field) => seo[field] === prev.seo[field])) {
        return prev;
      }
      return { ...prev, slug, seo };
    });
  }, [
    open,
    form.name,
    form.slug,
    form.category,
    form.subCategory,
    form.brand,
    form.price,
    form.keyFeaturesText,
    form.specifications,
    form.description,
    form.warranty,
    form.images,
    form.sku,
    manualSeoFields,
    slugManuallyEdited,
  ]);

  // Live SEO Audit Score (out of 100)
  const seoAudit = useMemo(() => {
    const titleLen = (form.seo.metaTitle || '').trim().length;
    const descLen = (form.seo.metaDescription || '').trim().length;
    const effectiveSlug = slugifyLocal(form.slug || form.name);
    const hasImg = form.images.some((u) => u.trim().length > 0);
    const hasAlt = (form.seo.imageAlt || '').trim().length >= 5;
    const searchText = `${form.seo.metaTitle} ${form.seo.metaDescription}`.toLowerCase();
    const hasCategoryTerm = [form.category, form.subCategory]
      .filter(Boolean)
      .some((value) => searchText.includes(value.toLowerCase()));
    const specificationCount = form.specifications.reduce(
      (count, group) => count + group.items.filter((item) => item.label.trim() && item.value.trim()).length,
      0
    );

    const checks = [
      { label: 'Meta Title (30–65 chars)', ok: titleLen >= 30 && titleLen <= 70, points: 20 },
      { label: 'Meta Description (80–160 chars)', ok: descLen >= 80 && descLen <= 165, points: 20 },
      { label: 'Clean SEO URL Slug', ok: effectiveSlug.length >= 4, points: 15 },
      { label: 'Product category in search snippet', ok: hasCategoryTerm, points: 10 },
      { label: 'Product specifications (3+)', ok: specificationCount >= 3, points: 15 },
      { label: 'Product Image URL Added', ok: hasImg, points: 10 },
      { label: 'Image Alt Text for Google Images', ok: hasAlt, points: 10 },
    ];
    const score = checks.reduce((s, c) => s + (c.ok ? c.points : 0), 0);
    return { score, checks, effectiveSlug, titleLen, descLen };
  }, [form]);

  if (!open) return null;

  const autoGenerateSeo = () => {
    const generated = generateProductSeo(form);
    if (!generated) return;
    setManualSeoFields({});
    setSlugManuallyEdited(false);
    setForm((prev) => ({
      ...prev,
      slug: generated.slug,
      seo: { ...prev.seo, ...generated.seo },
    }));
  };

  const handleSeoChange = (field, value) => {
    setManualSeoFields((prev) => ({ ...prev, [field]: true }));
    setForm((prev) => ({ ...prev, seo: { ...prev.seo, [field]: value } }));
  };

  const handleSpecGroupName = (gi, val) => {
    setForm((prev) => {
      const specs = [...prev.specifications];
      specs[gi] = { ...specs[gi], group: val };
      return { ...prev, specifications: specs };
    });
  };

  const handleSpecItemChange = (gi, ii, field, val) => {
    setForm((prev) => {
      const specs = [...prev.specifications];
      const items = [...specs[gi].items];
      items[ii] = { ...items[ii], [field]: val };
      specs[gi] = { ...specs[gi], items };
      return { ...prev, specifications: specs };
    });
  };

  const addSpecItem = (gi) => {
    setForm((prev) => {
      const specs = [...prev.specifications];
      specs[gi] = { ...specs[gi], items: [...specs[gi].items, { label: '', value: '' }] };
      return { ...prev, specifications: specs };
    });
  };

  const removeSpecItem = (gi, ii) => {
    setForm((prev) => {
      const specs = [...prev.specifications];
      specs[gi] = { ...specs[gi], items: specs[gi].items.filter((_, idx) => idx !== ii) };
      return { ...prev, specifications: specs };
    });
  };

  const addSpecGroup = () => {
    setForm((prev) => ({
      ...prev,
      specifications: [...prev.specifications, { group: 'Additional Specs', items: [{ label: '', value: '' }] }],
    }));
  };

  const removeSpecGroup = (gi) => {
    setForm((prev) => ({
      ...prev,
      specifications: prev.specifications.filter((_, idx) => idx !== gi),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanSpecs = form.specifications
        .map((g) => ({
          group: g.group.trim() || 'Specifications',
          items: g.items.filter((i) => i.label.trim() && i.value.trim()),
        }))
        .filter((g) => g.items.length > 0);

      const payload = {
        name: form.name.trim(),
        slug: form.slug.trim() || undefined,
        sku: form.sku.trim() || undefined,
        brand: form.brand.trim(),
        category: form.category,
        subCategory: form.subCategory.trim(),
        pcBuilderSlot: form.pcBuilderSlot || null,
        price: Number(form.price),
        regularPrice: Number(form.regularPrice || form.price),
        stock: Number(form.stock),
        status: form.status,
        badge: form.badge.trim(),
        warranty: form.warranty.trim(),
        featured: form.featured,
        flashDeal: form.flashDeal,
        description: form.description.trim(),
        images: form.images.map((u) => u.trim()).filter(Boolean),
        keyFeatures: form.keyFeaturesText
          .split('\n')
          .map((l) => l.trim())
          .filter(Boolean),
        specifications: cleanSpecs,
        compatibility: {
          socket: form.compatibility.socket.trim(),
          memoryType: form.compatibility.memoryType.trim(),
          formFactor: form.compatibility.formFactor.trim(),
          tdp: Number(form.compatibility.tdp) || 0,
          psuWattage: Number(form.compatibility.psuWattage) || 0,
        },
        seo: {
          metaTitle: form.seo.metaTitle.trim(),
          metaDescription: form.seo.metaDescription.trim(),
          metaKeywords: form.seo.metaKeywordsText
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean),
          canonicalUrl: form.seo.canonicalUrl.trim(),
          ogImage: form.seo.ogImage.trim(),
          imageAlt: form.seo.imageAlt.trim(),
          robots: form.seo.robots,
          gtin: form.seo.gtin.trim(),
          mpn: form.seo.mpn.trim(),
        },
      };

      const savedImages = [];
      for (const image of payload.images) {
        if (!image.startsWith('data:image/jpeg;base64,')) {
          savedImages.push(image);
          continue;
        }

        try {
          const response = await api.post('/images', { dataUrl: image });
          if (!response.data?.url) throw new Error('Image upload returned no URL.');
          savedImages.push(new URL(response.data.url, api.defaults.baseURL).href);
        } catch (error) {
          showToast(error.response?.data?.message || error.message || 'Failed to upload product image.', 'error');
          return;
        }
      }
      payload.images = savedImages;
      if (!manualSeoFields.ogImage && savedImages.length > 0) {
        payload.seo.ogImage = savedImages[0];
      }

      await onSave(payload, product?._id);
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-xs" onClick={onClose} />
      <form
        onSubmit={handleSubmit}
        className="relative z-10 w-full max-w-4xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="px-6 py-4 bg-[#081621] text-white flex items-center justify-between">
          <div>
            <h2 className="font-extrabold text-base">
              {isEdit ? `Edit Product — ${product.sku}` : 'Add New Product (Full Star Tech Schema + SEO)'}
            </h2>
            <p className="text-xs text-slate-400">
              Complete control over pricing, stock, images, grouped specs, compatibility &amp; Google SEO
            </p>
          </div>
          <button type="button" onClick={onClose} className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Sub-Tabs */}
        <div className="px-6 pt-3 border-b border-slate-200 dark:border-slate-800 flex flex-wrap gap-2 bg-slate-50 dark:bg-slate-800/40">
          {[
            { id: 'basic', label: '1. Basic & Pricing' },
            { id: 'media', label: '2. Images & Features' },
            { id: 'specs', label: '3. Specifications' },
            { id: 'compat', label: '4. Compatibility' },
            { id: 'seo', label: `5. SEO (${seoAudit.score}%)` },
          ].map((t) => (
            <button
              type="button"
              key={t.id}
              onClick={() => setModalTab(t.id)}
              className={`px-3.5 py-2 text-xs font-extrabold rounded-t-xl border-b-2 transition cursor-pointer ${modalTab === t.id
                ? 'border-[#EF4A23] text-[#EF4A23] bg-white dark:bg-slate-900'
                : 'border-transparent text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {modalTab === 'basic' && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold mb-1">{t('Product Full Title *')}</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder={t('Product title example')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-[#EF4A23]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold mb-1">{t('SKU / Product Code')}</label>
                  <input
                    value={form.sku}
                    onChange={(e) => setForm({ ...form, sku: e.target.value })}
                    placeholder={t('Auto-generated if blank')}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:border-[#EF4A23]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('SEO URL Slug')}</label>
                  <input
                    value={form.slug}
                    onChange={(e) => {
                      setSlugManuallyEdited(true);
                      setForm({ ...form, slug: e.target.value });
                    }}
                    placeholder={t('auto-generated-from-name')}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:border-[#EF4A23]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('Brand')} *</label>
                  <input
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs outline-none focus:border-[#EF4A23]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="block text-xs font-bold mb-1">{t('Category')} *</label>
                  <select
                    value={form.category}
                    onChange={(e) => {
                      const category = e.target.value;
                      const selectedCategory = categories.find((item) => item.name === category);
                      setForm({
                        ...form,
                        category,
                        subCategory: category === form.category
                          ? form.subCategory
                          : selectedCategory?.subs?.[0] || '',
                      });
                    }}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {categories.map((category) => (
                      <option key={category.name} value={category.name}>{category.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('Sub-Category')}</label>
                  <input
                    list="bsbd-subcat-list"
                    value={form.subCategory}
                    onChange={(e) => setForm({ ...form, subCategory: e.target.value })}
                    placeholder={t('Pick or type sub-category...')}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <datalist id="bsbd-subcat-list">
                    {(categories.find((category) => category.name === form.category)?.subs || ALL_CATEGORIES.flatMap((c) => c.subs)).map((sub) => (
                      <option key={sub} value={sub} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('PC Builder Slot')}</label>
                  <select
                    value={form.pcBuilderSlot}
                    onChange={(e) => setForm({ ...form, pcBuilderSlot: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {PC_SLOTS.map((s) => (
                      <option key={s} value={s}>{s ? `Slot: ${s.toUpperCase()}` : 'Not in PC Builder'}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
                <div>
                  <label className="block text-xs font-bold mb-1">{t('Cash Price (৳)')} *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('Regular / EMI Price (৳)')}</label>
                  <input
                    type="number"
                    min={0}
                    value={form.regularPrice}
                    onChange={(e) => setForm({ ...form, regularPrice: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('Stock Quantity')} *</label>
                  <input
                    type="number"
                    required
                    min={0}
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('Stock Status')}</label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>{st}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold mb-1">{t('Official Warranty')} {t('Text')}</label>
                  <input
                    value={form.warranty}
                    onChange={(e) => setForm({ ...form, warranty: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">{t('Card Badge (Optional)')}</label>
                  <input
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="e.g. Best Seller, Hot Deal, New Arrival"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="accent-[#EF4A23] w-4 h-4"
                  />
                  Show in Homepage Featured Products
                </label>
                <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.flashDeal}
                    onChange={(e) => setForm({ ...form, flashDeal: e.target.checked })}
                    className="accent-[#EF4A23] w-4 h-4"
                  />
                  Include in Flash Deals / Happy Hour
                </label>
              </div>
            </div>
          )}

          {modalTab === 'media' && (
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold">Product Image URLs (Gallery)</label>
                  <div className="flex items-center gap-3">
                    <label className={`text-xs font-bold flex items-center gap-1 ${uploadingImages ? 'text-slate-400 cursor-wait' : 'text-[#EF4A23] cursor-pointer'}`}>
                      <Upload className="w-3.5 h-3.5" />
                      {uploadingImages ? 'Optimizing images...' : 'Upload from PC'}
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        disabled={uploadingImages}
                        onChange={handleImageFilesChange}
                        className="sr-only"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, images: [...form.images, ''] })}
                      className="text-xs font-bold text-[#EF4A23] flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Image URL
                    </button>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mb-2">
                  JPG, PNG, or WebP. Images are resized and compressed before saving; uploaded images are limited to 4 MB total per product.
                </p>
                <div className="space-y-2.5">
                  {form.images.map((url, idx) => (
                    <div key={idx} className="flex items-center gap-2.5">
                      <div className="w-12 h-12 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 shrink-0">
                        <ProductImage src={url} alt="" className="w-full h-full object-cover" />
                      </div>
                      <input
                        value={url}
                        onChange={(e) => {
                          const imgs = [...form.images];
                          imgs[idx] = e.target.value;
                          setForm({ ...form, images: imgs });
                        }}
                        placeholder="https://images.unsplash.com/..."
                        className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                      />
                      {form.images.length > 1 && (
                        <button
                          type="button"
                          onClick={() => setForm({ ...form, images: form.images.filter((_, i) => i !== idx) })}
                          className="p-2 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Key Features (One bullet point per line)</label>
                <textarea
                  rows={5}
                  value={form.keyFeaturesText}
                  onChange={(e) => setForm({ ...form, keyFeaturesText: e.target.value })}
                  placeholder={"8 Cores, 16 Threads\nMax Boost Clock up to 5.0GHz\nSocket AM5 | DDR5 Support"}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold mb-1">Full Product Description</label>
                <textarea
                  rows={4}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Detailed overview displayed on the product Description tab..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                />
              </div>
            </div>
          )}

          {modalTab === 'specs' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-xs text-slate-500">
                  Build Star Tech-style grouped specifications tables (e.g., Basic Information, Display, Warranty).
                </p>
                <button
                  type="button"
                  onClick={addSpecGroup}
                  className="px-3 py-1.5 rounded-xl bg-[#081621] text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Spec Group
                </button>
              </div>

              {form.specifications.map((grp, gi) => (
                <div
                  key={gi}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/40 space-y-2.5"
                >
                  <div className="flex items-center gap-2">
                    <input
                      value={grp.group}
                      onChange={(e) => handleSpecGroupName(gi, e.target.value)}
                      placeholder="Group Title (e.g. Display Specs)"
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-extrabold text-[#EF4A23]"
                    />
                    <button
                      type="button"
                      onClick={() => addSpecItem(gi)}
                      className="px-2.5 py-1.5 rounded-lg bg-orange-500/15 text-[#EF4A23] text-xs font-bold cursor-pointer"
                    >
                      + Row
                    </button>
                    {form.specifications.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeSpecGroup(gi)}
                        className="p-1.5 text-rose-500 hover:bg-rose-500/10 rounded-lg cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  {grp.items.map((item, ii) => (
                    <div key={ii} className="grid grid-cols-12 gap-2 items-center">
                      <input
                        value={item.label}
                        onChange={(e) => handleSpecItemChange(gi, ii, 'label', e.target.value)}
                        placeholder="Label (e.g. Refresh Rate)"
                        className="col-span-5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                      <input
                        value={item.value}
                        onChange={(e) => handleSpecItemChange(gi, ii, 'value', e.target.value)}
                        placeholder="Value (e.g. 180Hz IPS)"
                        className="col-span-6 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => removeSpecItem(gi, ii)}
                        className="col-span-1 p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer flex justify-center"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          )}

          {modalTab === 'compat' && (
            <div className="space-y-4">
              <p className="text-xs text-slate-500">
                Used by the Smart PC Builder to automatically check socket/RAM compatibility and compute PSU wattage.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1">CPU / Motherboard Socket</label>
                  <input
                    value={form.compatibility.socket}
                    onChange={(e) =>
                      setForm({ ...form, compatibility: { ...form.compatibility, socket: e.target.value } })
                    }
                    placeholder="AM5, AM4, LGA1700, LGA1851"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Memory Type (Mobo / RAM / CPU)</label>
                  <select
                    value={form.compatibility.memoryType}
                    onChange={(e) =>
                      setForm({ ...form, compatibility: { ...form.compatibility, memoryType: e.target.value } })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    <option value="">None / N/A</option>
                    <option value="DDR5">DDR5</option>
                    <option value="DDR4">DDR4</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Form Factor (Mobo / Casing)</label>
                  <input
                    value={form.compatibility.formFactor}
                    onChange={(e) =>
                      setForm({ ...form, compatibility: { ...form.compatibility, formFactor: e.target.value } })
                    }
                    placeholder="ATX, mATX, ITX, E-ATX"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">Estimated Power Draw / TDP (Watts)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.compatibility.tdp}
                    onChange={(e) =>
                      setForm({ ...form, compatibility: { ...form.compatibility, tdp: e.target.value } })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1">PSU Rated Wattage (Only for Power Supplies)</label>
                  <input
                    type="number"
                    min={0}
                    value={form.compatibility.psuWattage}
                    onChange={(e) =>
                      setForm({ ...form, compatibility: { ...form.compatibility, psuWattage: e.target.value } })
                    }
                    placeholder="e.g. 750 or 850"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {modalTab === 'seo' && (
            <div className="space-y-5">
              {/* Header + 1-Click Auto Generate */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-gradient-to-r from-indigo-50 to-orange-50 dark:from-indigo-500/10 dark:to-orange-500/10 border border-indigo-200 dark:border-indigo-500/30">
                <div>
                  <div className="text-xs font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Globe className="w-4 h-4 text-[#EF4A23]" />
                    Product SEO Score:{' '}
                    <span
                      className={
                        seoAudit.score >= 80
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : seoAudit.score >= 50
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-rose-600'
                      }
                    >
                      {seoAudit.score}/100
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Generates Google Product Schema (JSON-LD), Open Graph, sitemap.xml &amp; rich snippets automatically.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={autoGenerateSeo}
                  className="px-3.5 py-2 rounded-xl bg-[#081621] hover:bg-[#EF4A23] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Auto-Generate SEO
                </button>
              </div>
              <p className="text-[11px] text-slate-500">
                SEO updates from the product name, category, price, features, and specifications. Manually edited fields are kept.
              </p>

              {/* Google SERP Live Preview */}
              <div className="p-4 rounded-2xl bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                  Google Search Live Preview
                </div>
                <div className="text-xs text-emerald-700 dark:text-emerald-400 truncate">
                  https://businessstorybd.com › product › {seoAudit.effectiveSlug || 'your-product-slug'}
                </div>
                <div className="text-base font-semibold text-blue-700 dark:text-blue-400 leading-snug line-clamp-1">
                  {form.seo.metaTitle || (form.name ? `${form.name} Price in Bangladesh | Business Story BD` : 'Product Title Price in Bangladesh | Business Story BD')}
                </div>
                <div className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2">
                  {form.seo.metaDescription ||
                    `Buy ${form.name || 'this product'} in Bangladesh at the best price with official warranty from Business Story BD (businessstorybd.com).`}
                </div>
              </div>

              {/* SEO Fields */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <label>Meta Title (Ideal: 30–65 chars)</label>
                    <span className={seoAudit.titleLen > 70 ? 'text-rose-500' : 'text-slate-400'}>
                      {seoAudit.titleLen}/70
                    </span>
                  </div>
                  <input
                    value={form.seo.metaTitle}
                    onChange={(e) => handleSeoChange('metaTitle', e.target.value)}
                    placeholder="e.g. ASUS ROG Strix RTX 4070 Price in Bangladesh | Business Story BD"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div className="sm:col-span-2">
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <label>Meta Description (Ideal: 80–160 chars)</label>
                    <span className={seoAudit.descLen > 165 ? 'text-rose-500' : 'text-slate-400'}>
                      {seoAudit.descLen}/160
                    </span>
                  </div>
                  <textarea
                    rows={3}
                    value={form.seo.metaDescription}
                    onChange={(e) => handleSeoChange('metaDescription', e.target.value)}
                    placeholder="Compelling search snippet mentioning price in BDT, warranty & key specs..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold mb-1">Focus Keywords (comma-separated)</label>
                  <input
                    value={form.seo.metaKeywordsText}
                    onChange={(e) => handleSeoChange('metaKeywordsText', e.target.value)}
                    placeholder="rtx 4070 price in bd, asus graphics card bangladesh, gaming gpu"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                  <p className="mt-1 text-[10px] text-slate-500">
                    Search engines generally do not use meta keywords for ranking. Product content, title, images, and structured specifications matter more.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Image Alt Text</label>
                  <input
                    value={form.seo.imageAlt}
                    onChange={(e) => handleSeoChange('imageAlt', e.target.value)}
                    placeholder="Descriptive alt text for Google Images"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Robots Directive</label>
                  <select
                    value={form.seo.robots}
                    onChange={(e) => setForm({ ...form, seo: { ...form.seo, robots: e.target.value } })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  >
                    {ROBOTS_OPTIONS.map((r) => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Open Graph Image URL (Social Preview)</label>
                  <input
                    value={form.seo.ogImage}
                    onChange={(e) => handleSeoChange('ogImage', e.target.value)}
                    placeholder="Defaults to first product image"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">Canonical URL (Optional Override)</label>
                  <input
                    value={form.seo.canonicalUrl}
                    onChange={(e) => handleSeoChange('canonicalUrl', e.target.value)}
                    placeholder="Auto-generated from product slug"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">MPN (Manufacturer Part #)</label>
                  <input
                    value={form.seo.mpn}
                    onChange={(e) => handleSeoChange('mpn', e.target.value)}
                    placeholder="Defaults to SKU"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold mb-1">GTIN / EAN / Barcode (Optional)</label>
                  <input
                    value={form.seo.gtin}
                    onChange={(e) => setForm({ ...form, seo: { ...form.seo, gtin: e.target.value } })}
                    placeholder="e.g. 4711387000000"
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs"
                  />
                </div>
              </div>

              {/* Checklist */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                {seoAudit.checks.map((c) => (
                  <div key={c.label} className="flex items-center gap-2 text-xs">
                    {c.ok ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : (
                      <AlertCircle className="w-4 h-4 text-slate-400 shrink-0" />
                    )}
                    <span className={c.ok ? 'font-semibold text-slate-800 dark:text-slate-200' : 'text-slate-400'}>
                      {c.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-[#EF4A23] hover:bg-[#d93d18] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-lg shadow-orange-500/25 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            {saving ? 'Saving...' : isEdit ? 'Save All Changes' : 'Publish Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
