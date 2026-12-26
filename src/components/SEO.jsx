import { useEffect } from 'react';

export const SITE_URL = 'https://businessstorybd.com';
export const BRAND_NAME = 'Business Story BD';
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-business-story-bd.png`;

function setMetaTag(attrName, attrValue, content) {
  if (content === undefined || content === null || content === '') return;
  let el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', String(content));
}

function removeMetaTag(attrName, attrValue) {
  const el = document.head.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (el) el.remove();
}

function setCanonical(href) {
  let link = document.head.querySelector('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

/**
 * Dynamic per-page & per-product SEO manager for https://businessstorybd.com/
 * Updates <title>, meta tags, Open Graph, Twitter Card, canonical URL, and JSON-LD structured data.
 */
export default function SEO({
  title = `${BRAND_NAME} — Leading Computer, Laptop & Tech Store in Bangladesh`,
  description = `Shop authentic laptops, custom gaming PCs, RTX graphics cards, processors, monitors, and tech gear in Bangladesh at ${BRAND_NAME} (businessstorybd.com) with official warranty.`,
  keywords = [],
  canonical,
  image = DEFAULT_OG_IMAGE,
  imageAlt = `${BRAND_NAME} — Official Tech Store in Bangladesh`,
  type = 'website',
  robots = 'index, follow',
  price,
  currency = 'BDT',
  availability,
  jsonLd,
}) {
  useEffect(() => {
    const pathname = typeof window !== 'undefined' ? window.location.pathname : '/';
    const search = typeof window !== 'undefined' ? window.location.search : '';
    const pageUrl = canonical || `${SITE_URL}${pathname}${search}`;

    document.title = title;
    setMetaTag('name', 'description', description);
    setMetaTag('name', 'robots', robots);

    const kwStr = Array.isArray(keywords) ? keywords.filter(Boolean).join(', ') : keywords;
    if (kwStr) setMetaTag('name', 'keywords', kwStr);
    else removeMetaTag('name', 'keywords');

    if (pageUrl) setCanonical(pageUrl);

    // Open Graph
    setMetaTag('property', 'og:site_name', BRAND_NAME);
    setMetaTag('property', 'og:type', type);
    setMetaTag('property', 'og:title', title);
    setMetaTag('property', 'og:description', description);
    if (pageUrl) setMetaTag('property', 'og:url', pageUrl);
    if (image) {
      setMetaTag('property', 'og:image', image);
      if (imageAlt) setMetaTag('property', 'og:image:alt', imageAlt);
    }

    // Product-specific OG tags
    if (type === 'product' && price !== undefined && price !== null) {
      setMetaTag('property', 'product:price:amount', price);
      setMetaTag('property', 'product:price:currency', currency);
      if (availability) setMetaTag('property', 'product:availability', availability);
    } else {
      removeMetaTag('property', 'product:price:amount');
      removeMetaTag('property', 'product:price:currency');
      removeMetaTag('property', 'product:availability');
    }

    // Twitter Cards
    setMetaTag('name', 'twitter:card', image ? 'summary_large_image' : 'summary');
    setMetaTag('name', 'twitter:title', title);
    setMetaTag('name', 'twitter:description', description);
    if (image) setMetaTag('name', 'twitter:image', image);

    // Structured Data (JSON-LD)
    const scriptId = 'bsbd-seo-jsonld';
    const prev = document.getElementById(scriptId);
    if (prev) prev.remove();

    if (jsonLd) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      const existing = document.getElementById(scriptId);
      if (existing) existing.remove();
    };
  }, [title, description, keywords, canonical, image, imageAlt, type, robots, price, currency, availability, jsonLd]);

  return null;
}

export function buildProductJsonLd(product, pageUrl) {
  if (!product) return null;
  const canonicalUrl = pageUrl || product.seo?.canonicalUrl || `${SITE_URL}/product/${product.slug}`;
  const availability =
    product.status === 'In Stock'
      ? 'https://schema.org/InStock'
      : product.status === 'Pre-Order'
      ? 'https://schema.org/PreOrder'
      : 'https://schema.org/OutOfStock';

  const images = (product.images || []).filter(Boolean);
  const ogImg = product.seo?.ogImage || images[0] || DEFAULT_OG_IMAGE;

  const productSchema = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    url: canonicalUrl,
    sku: product.sku,
    mpn: product.seo?.mpn || product.sku,
    ...(product.seo?.gtin ? { gtin: product.seo.gtin } : {}),
    description:
      product.seo?.metaDescription ||
      product.description ||
      (product.keyFeatures || []).join('. '),
    image: images.length > 0 ? images : [ogImg],
    brand: {
      '@type': 'Brand',
      name: product.brand,
    },
    category: [product.category, product.subCategory].filter(Boolean).join(' > '),
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'BDT',
      price: Number(product.price) || 0,
      itemCondition: 'https://schema.org/NewCondition',
      availability,
      seller: {
        '@type': 'Organization',
        name: BRAND_NAME,
        url: SITE_URL,
      },
    },
  };

  if (product.reviewCount > 0 && product.rating > 0) {
    productSchema.aggregateRating = {
      '@type': 'AggregateRating',
      ratingValue: product.rating,
      reviewCount: product.reviewCount,
      bestRating: 5,
      worstRating: 1,
    };
  }

  if (Array.isArray(product.reviews) && product.reviews.length > 0) {
    productSchema.review = product.reviews.slice(0, 5).map((r) => ({
      '@type': 'Review',
      author: { '@type': 'Person', name: r.userName },
      reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5, worstRating: 1 },
      reviewBody: r.comment,
    }));
  }

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    {
      '@type': 'ListItem',
      position: 2,
      name: product.category,
      item: `${SITE_URL}/products?category=${encodeURIComponent(product.category)}`,
    },
  ];
  if (product.subCategory) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: product.subCategory,
      item: `${SITE_URL}/products?category=${encodeURIComponent(product.category)}&subCategory=${encodeURIComponent(product.subCategory)}`,
    });
  }
  breadcrumbItems.push({
    '@type': 'ListItem',
    position: breadcrumbItems.length + 1,
    name: product.name,
    item: canonicalUrl,
  });

  return [
    productSchema,
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
  ];
}

export function buildCategoryJsonLd({ category, subCategory, search, products = [], total = 0, canonicalUrl }) {
  const heading = search
    ? `Search: ${search}`
    : subCategory
    ? `${subCategory} in Bangladesh`
    : category
    ? `${category} in Bangladesh`
    : 'All Tech Products in Bangladesh';

  const breadcrumbItems = [
    { '@type': 'ListItem', position: 1, name: 'Home', item: `${SITE_URL}/` },
    { '@type': 'ListItem', position: 2, name: 'Products', item: `${SITE_URL}/products` },
  ];
  if (category) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: 3,
      name: category,
      item: `${SITE_URL}/products?category=${encodeURIComponent(category)}`,
    });
  }
  if (subCategory) {
    breadcrumbItems.push({
      '@type': 'ListItem',
      position: breadcrumbItems.length + 1,
      name: subCategory,
      item: canonicalUrl,
    });
  }

  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: `${heading} | ${BRAND_NAME}`,
    url: canonicalUrl,
    isPartOf: {
      '@type': 'WebSite',
      name: BRAND_NAME,
      url: SITE_URL,
    },
    numberOfItems: total,
  };

  const schemas = [
    collectionSchema,
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: breadcrumbItems,
    },
  ];

  if (products.length > 0) {
    schemas.push({
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: heading,
      numberOfItems: products.length,
      itemListElement: products.slice(0, 12).map((p, idx) => ({
        '@type': 'ListItem',
        position: idx + 1,
        url: `${SITE_URL}/product/${p.slug}`,
        name: p.name,
      })),
    });
  }

  return schemas;
}
