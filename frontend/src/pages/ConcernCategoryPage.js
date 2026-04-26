import React, { useEffect, useState, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import axios from 'axios';
import { Star, ShoppingCart, ArrowRight, BadgeCheck, Heart, ChevronLeft, Sparkles, Award, Clock, Check } from 'lucide-react';
import { addToCart } from './Homepage';
import CircularCategoryStrip from '../components/CircularCategoryStrip';

const API = process.env.REACT_APP_BACKEND_URL;

/**
 * ConcernCategoryPage - shared component for /concern/:slug and /category/:slug.
 *
 * Concern mode:
 *   1. Hero with concern accent
 *   2. CIRCULAR CATEGORY STRIP — shows skincare categories that have products for this concern.
 *   3. (When ?cat=slug query is set OR no categories) - product grid for the selected category / all
 *
 * Category mode:
 *   1. Hero with category accent
 *   2. Product grid (all products in this category)
 */
export default function ConcernCategoryPage({ mode = 'concern' }) {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [allCategories, setAllCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCat, setActiveCat] = useState('all');

  useEffect(() => {
    setLoading(true);
    setActiveCat('all');
    const calls = [
      mode === 'concern'
        ? axios.get(`${API}/api/concerns/${slug}`)
        : axios.get(`${API}/api/categories/${slug}`),
    ];
    if (mode === 'concern') {
      calls.push(axios.get(`${API}/api/categories`));
    }
    Promise.all(calls)
      .then(([main, cats]) => {
        setData(main.data);
        if (cats) setAllCategories(cats.data || []);
      })
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [slug, mode]);

  const products = data?.products || [];
  const head = mode === 'concern' ? data?.concern : data?.category;

  // For concern mode: categories that have at least 1 product for this concern (with metadata)
  const concernCategoryItems = useMemo(() => {
    if (mode !== 'concern' || !products.length) return [];
    const slugs = new Set(products.map(p => p.category).filter(Boolean));
    return allCategories
      .filter(c => slugs.has(c.slug))
      .map(c => ({
        ...c,
        accent_from: head?.accent_from || '#dcfce7',
        accent_to: head?.accent_to || '#bbf7d0',
        // Override route prefix not used; we'll pass routePrefix to strip
      }));
  }, [products, allCategories, mode, head]);

  // Product grid filter based on activeCat (concern mode only)
  const visibleProducts = useMemo(() => {
    if (mode === 'concern' && activeCat !== 'all') {
      return products.filter(p => p.category === activeCat);
    }
    return products;
  }, [products, activeCat, mode]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (!head) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center text-gray-500">
        <div className="text-center">
          <p>Page not found.</p>
          <Link to="/" className="text-green-700 underline mt-2 inline-block">Back to home</Link>
        </div>
      </div>
    );
  }

  const accentFrom = head.accent_from || '#dcfce7';
  const accentText = head.accent_text || '#14532d';

  return (
    <div className="min-h-screen bg-gradient-to-b from-stone-50 via-white to-stone-50" data-testid={`${mode}-page`}>
      {/* SLIM HEADER — same compact look for both concern and category modes */}
      <section className="bg-white border-b border-stone-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 sm:py-5">
          <Link
            to={mode === 'concern' ? '/skincare' : '/cosmetics'}
            className="inline-flex items-center gap-1 text-[11px] sm:text-xs font-semibold mb-2 hover:underline"
            style={{ color: accentText }}
          >
            <ChevronLeft size={13} /> Back to {mode === 'concern' ? 'Skincare' : 'Cosmetics'}
          </Link>
          <h1 className="font-heading text-xl sm:text-3xl font-black leading-tight tracking-tight" style={{ color: accentText }}>
            {head.icon && <span className="mr-2">{head.icon}</span>}
            {mode === 'concern'
              ? <>For {head.name.toLowerCase()}, choose a <span className="italic">product type</span></>
              : <>{head.name}</>
            }
          </h1>
          {mode === 'category' && head.tagline && (
            <p className="text-xs sm:text-sm font-medium mt-1.5" style={{ color: accentText, opacity: 0.7 }}>
              {head.tagline}
            </p>
          )}
        </div>
      </section>

      {/* CONCERN MODE: CIRCULAR CATEGORY PICKER */}
      {mode === 'concern' && concernCategoryItems.length > 0 && (
        <section className="bg-white border-b border-stone-100">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 py-7 sm:py-10">
            <CircularCategoryStrip
              items={concernCategoryItems}
              routePrefix="/category"
              title={<>Choose a <span className="italic" style={{ color: accentText }}>product type</span></>}
              subtitle={`For ${head.name.toLowerCase()}`}
              accent={accentText}
              testIdPrefix="concern-cat"
            />
          </div>
        </section>
      )}

      {/* PRODUCT GRID */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-7 sm:py-12">
        <div className="flex items-end justify-between mb-4 sm:mb-5 px-1">
          <h2 className="font-heading text-base sm:text-2xl font-black text-gray-900">
            {visibleProducts.length} product{visibleProducts.length === 1 ? '' : 's'}
            {mode === 'concern' ? ' for ' : ' in '}
            <span style={{ color: accentText }}>{head.name}</span>
          </h2>
          <Link to="/shop" className="text-[11px] sm:text-xs font-bold hover:underline flex items-center gap-1" style={{ color: accentText }}>
            View entire shop <ArrowRight size={12} />
          </Link>
        </div>

        {visibleProducts.length === 0 ? (
          <div className="bg-white border rounded-2xl p-10 text-center text-sm text-gray-500" style={{ borderColor: accentFrom }}>
            No products yet for this {mode === 'concern' ? 'concern' : 'category'}. Check back soon!
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
            {visibleProducts.map(product => <ProductCard key={product.slug} product={product} />)}
          </div>
        )}
      </div>
    </div>
  );
}


/**
 * Reusable Product Card — clean, minimal layout (Nykaa-style).
 *  - Top ribbon: TBL countdown / Bestseller / New Launch / etc.
 *  - White image area with discount chip top-left + heart top-right.
 *  - Brand label (uppercase eyebrow) + product name + ingredients.
 *  - MRP struck + sale price + green % off.
 *  - Green "Get it for ₹X with WELCOME50" pill.
 *  - "Free Skin Analysis included" small accent line.
 *  - Star rating + review count.
 *  - Pill "ADD TO BAG" button in brand green at the bottom.
 */
export function ProductCard({ product, compact = false }) {
  return (
    <div
      className="group relative bg-white rounded-2xl ring-1 ring-gray-200/70 hover:ring-green-300 overflow-hidden hover:shadow-[0_18px_50px_-15px_rgba(34,197,94,0.22)] hover:-translate-y-0.5 transition-all duration-500 flex flex-col h-full"
      data-testid={`product-card-${product.slug}`}
    >
      {/* TOP RIBBON */}
      {product.is_to_be_launched ? (
        <div className="bg-gradient-to-r from-green-700 to-green-800 text-white text-[9px] sm:text-[10px] font-black px-3 py-1.5 text-center tracking-[0.16em] flex items-center justify-center gap-1 uppercase">
          <Clock size={10} />
          {product.days_to_launch != null ? `Launching in ${product.days_to_launch}d` : 'Coming Soon'}
        </div>
      ) : product.badge === 'Bestseller' ? (
        <div className="absolute top-2.5 left-2.5 z-10 bg-amber-100 text-amber-800 text-[9px] sm:text-[10px] font-black px-2 py-1 rounded-full flex items-center gap-1 tracking-[0.12em] uppercase shadow-sm" data-testid={`badge-bestseller-${product.slug}`}>
          <Award size={9} /> Bestseller
        </div>
      ) : product.badge === 'New Launch' ? (
        <div className="absolute top-2.5 left-2.5 z-10 bg-green-100 text-green-800 text-[9px] sm:text-[10px] font-black px-2 py-1 rounded-full flex items-center gap-1 tracking-[0.12em] uppercase shadow-sm">
          <Sparkles size={9} /> New
        </div>
      ) : product.badge ? (
        <div className="absolute top-2.5 left-2.5 z-10 bg-stone-100 text-stone-700 text-[9px] sm:text-[10px] font-black px-2 py-1 rounded-full flex items-center gap-1 tracking-[0.12em] uppercase shadow-sm">
          <BadgeCheck size={9} /> {product.badge}
        </div>
      ) : null}

      {/* HEART — top right of image (always shown for visual consistency) */}
      <button aria-label="Wishlist" data-testid={`wishlist-${product.slug}`} className="absolute top-2.5 right-2.5 z-10 w-8 h-8 rounded-full bg-white/95 backdrop-blur ring-1 ring-gray-200 flex items-center justify-center text-gray-300 hover:text-rose-500 hover:bg-white hover:ring-rose-200 transition-all shadow-sm">
        <Heart size={14} />
      </button>

      {/* IMAGE — clean white card */}
      <Link to={`/product/${product.slug}`} className="block">
        <div className="aspect-square bg-white flex items-center justify-center p-5 sm:p-6 relative overflow-hidden">
          {product.images?.[0] ? (
            <img src={product.images[0]} alt={product.short_name} loading="lazy" className="max-w-[85%] max-h-[85%] object-contain transition-transform duration-700 group-hover:scale-105" />
          ) : (
            <Sparkles className="w-10 h-10 text-green-200" />
          )}
        </div>
      </Link>

      {/* CONTENT — same structure for live and TBL products. Strict min-heights
           keep every row aligned across cards regardless of text length. */}
      <div className="px-3 sm:px-4 pb-3 sm:pb-4 pt-1 flex flex-col flex-1 border-t border-stone-100">
        {/* BRAND EYEBROW */}
        <p className="text-[9px] sm:text-[10px] font-black tracking-[0.22em] uppercase text-green-700 mb-0.5 mt-2 leading-none h-3">Celesta Glow</p>

        {/* TITLE — exactly 2 lines */}
        <Link to={`/product/${product.slug}`}>
          <h3 className="font-semibold text-stone-900 text-[13px] sm:text-[14px] leading-snug mb-1 group-hover:text-green-700 line-clamp-2 transition-colors h-[34px] sm:h-[40px]" data-testid={`product-name-${product.slug}`}>
            {product.short_name}
          </h3>
        </Link>

        {/* INGREDIENTS / SIZE — exactly 1 line, fixed height */}
        <p className="text-[10px] sm:text-[11px] text-stone-500 line-clamp-1 mb-2 h-[14px] sm:h-[16px]">
          {product.key_ingredients || product.size || 'Clinically formulated'}
        </p>

        {/* PRICE ROW — fixed height so cards with no discount still align */}
        <div className="flex items-baseline flex-nowrap gap-x-1.5 sm:gap-x-2 mb-2 h-[22px] sm:h-[26px]">
          <span className="text-[11px] sm:text-xs text-stone-400 line-through">₹{product.mrp}</span>
          <span className="text-base sm:text-lg font-black text-stone-900 leading-none">₹{product.prepaid_price}</span>
          {product.discount_percent > 0 && (
            <span className="text-[10px] sm:text-[11px] font-black text-green-700 border-l border-stone-200 pl-1.5 sm:pl-2 whitespace-nowrap">{product.discount_percent}% Off</span>
          )}
        </div>

        {/* COUPON PILL — fixed height */}
        <div className="inline-flex items-center gap-1.5 self-start bg-green-50 border border-green-100 rounded-full px-2 mb-1.5 h-[22px] max-w-full">
          <span className="w-3.5 h-3.5 bg-green-600 rounded-full flex items-center justify-center flex-shrink-0">
            <Check size={8} className="text-white" strokeWidth={3} />
          </span>
          <p className="text-[10px] sm:text-[11px] text-green-800 font-bold leading-none truncate">
            Get it for ₹{product.prepaid_price - 50}
          </p>
        </div>

        {/* COMPLIMENTARY GIFT LINE — fixed height */}
        <p className="text-[10px] sm:text-[11px] text-emerald-700 font-bold mb-2 flex items-center gap-1 h-[14px] sm:h-[16px] leading-none">
          <Sparkles size={10} /> Free skin analysis included
        </p>

        {/* RATING — fixed height */}
        <div className="flex items-center gap-1 mb-2.5 h-[14px] leading-none">
          <div className="flex">
            {[1,2,3,4,5].map(i => (
              <Star key={i} size={11} className={i <= Math.floor(product.rating || 4.8) ? 'fill-amber-400 text-amber-400' : 'text-stone-200'} />
            ))}
          </div>
          <span className="text-[10px] sm:text-[11px] text-stone-500">({product.reviews_count?.toLocaleString() || '0'})</span>
        </div>

        {/* CTA ROW — only difference between TBL and live: button label */}
        {product.is_to_be_launched ? (
          <div className="mt-auto flex items-center gap-2">
            <button
              aria-label="Wishlist"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white ring-1 ring-stone-200 flex items-center justify-center text-stone-400 hover:text-rose-500 hover:ring-rose-200 transition-all flex-shrink-0"
              data-testid={`wishlist-cta-${product.slug}`}
            >
              <Heart size={15} />
            </button>
            <button
              disabled
              className="flex-1 bg-stone-100 text-stone-500 text-[12px] sm:text-sm font-bold py-2.5 sm:py-3 rounded-full flex items-center justify-center gap-1.5 cursor-not-allowed"
              data-testid={`coming-soon-${product.slug}`}
            >
              <Clock size={13} /> <span className="tracking-wide">Coming Soon</span>
            </button>
          </div>
        ) : (
          <div className="mt-auto flex items-center gap-2">
            <button
              aria-label="Wishlist"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-white ring-1 ring-stone-200 flex items-center justify-center text-stone-400 hover:text-rose-500 hover:ring-rose-200 transition-all flex-shrink-0"
              data-testid={`wishlist-cta-${product.slug}`}
            >
              <Heart size={15} />
            </button>
            <button
              onClick={() => addToCart(product.slug)}
              className="flex-1 group/btn relative bg-green-600 hover:bg-green-700 text-white text-[12px] sm:text-sm font-bold py-2.5 sm:py-3 rounded-full flex items-center justify-center gap-1.5 transition-all shadow-sm shadow-green-700/20 hover:shadow-md"
              data-testid={`add-cart-${product.slug}`}
            >
              <span className="tracking-wide">Add to Bag</span>
              <ShoppingCart size={13} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
