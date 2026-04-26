# Celesta Glow — PRD (Product Requirements Document)

## Original problem statement
> clone and build https://github.com/shadnazar/CG5.git  
> Then: deep-analyze the 3-niche frontend (anti-aging, skincare, cosmetics) — categories, products, badges, prices, inventory, sorting, filters, banners. Build a comprehensive admin dashboard for full per-niche customization with images, sections, colors, etc.

## Architecture
- **Frontend**: React 19 (CRACO) + TailwindCSS + Radix UI + lucide-react. Public site at `/`, `/skincare`, `/cosmetics`, `/shop`, `/concern/:slug`, `/category/:slug`, `/product/:slug`, `/cart`, `/checkout`. Admin portal at `/admin/*`. Employee portal at `/employee/*`. Landing-page funnels at `/:slug/*`.
- **Backend**: FastAPI + Motor (async MongoDB). All API routes under `/api/*`. Sub-modules: `routes/products.py`, `routes/concerns.py`, `routes/admin.py`, `routes/consultation.py`, `routes/landing_pages.py`, `routes/i18n.py`. Migrations in `backend/migrations.py`, seed in `backend/concerns_seed.py`.
- **DB**: MongoDB (single `test_database`). Collections: `products`, `combos`, `concerns`, `categories`, `niches`, `coupons`, `site_settings` (single doc `_id="main"`), `orders`, `before_after_images`, etc.
- **Auth**: admin password (`celestaglow2024`) → session token (header `X-Admin-Token`). Employees have separate session tokens with permissions.

## User personas
1. **Customer (D2C)** — discovers via niche-specific home, picks concern/category, buys product/combo, optionally pre-orders TBL items.
2. **Admin** — manages catalog, customizes each niche home page, runs promotions, sees analytics.
3. **Employee** — limited admin access (orders/customers/blogs/landing pages/consultations) per their permission set.

## Core requirements
- Multi-niche storefront (anti-aging primary, skincare, cosmetics).
- Per-niche home pages with hero, bestsellers, optional concern/category strip, CTA section.
- Cart/checkout with COD + Razorpay (currently inactive — no key).
- TBL (To-Be-Launched) system with auto-flip on launch date passing.
- Pre-order flow for TBL items.
- Banner carousel on anti-aging home (admin-managed, sortable, autoplay).
- Coupons / referrals / volume discounts.
- Concerns + Categories taxonomy with niche tagging.
- Stock qty + low-stock threshold per product.
- Admin sort/filter/search/reorder for product catalog.
- Comprehensive per-niche admin customization for hero, bestsellers grid, CTA section, visibility toggles, circular strip copy.

## What's been implemented (incremental log)
### Apr 26, 2026 — Initial clone & build
- Cloned `shadnazar/CG5` into `/app`, installed all Py + Yarn deps.
- Patched `server.py` to make Razorpay client init optional when keys are missing.
- 17 products / 3 combos / 3 banners / 8 concerns / 31 categories all seeded.
- Verified end-to-end: home, /skincare, /cosmetics, /admin all render.

### Apr 26, 2026 — Per-niche customization & admin pass
**Backend**
- Added `niche_settings: Optional[Dict[str, Dict]]` to `SiteSettingsUpdate`.
- Added `stock_qty`, `low_stock_threshold` to `ProductCreate` / `ProductUpdate` with defaults 100 / 10.
- Added `niche` field to `ConcernUpsert` and `CategoryUpsert`.
- New endpoint: `POST /api/admin/products/reorder` for bulk sort_order update.
- Migration `migrate_product_inventory` — backfills 17 products with stock fields.
- Migration `migrate_concern_category_niche` — backfills 8 concerns + 31 categories with niche field.
- Migration `migrate_banner_carousel` extended to seed `niche_settings` defaults (hero/bestsellers/cta_section/visibility for all 3 niches).

**Frontend**
- New page `/admin/niches` (AdminNiches.js): tabbed UI (Anti-Aging / Skincare / Cosmetics × Hero / Bestsellers / CTA / Visibility / Strip). Every field admin-editable: hero images (desktop + mobile, with file upload), eyebrow, title lines, subtitle, CTA labels/links, accent + accent_dark + accent_bg color pickers; bestsellers limit + sort_by + title text; CTA section colors + copy with live preview; section visibility toggles; circular strip copy.
- Refactored `Homepage.js` (anti-aging), `SkincareHome.js`, `CosmeticsHome.js` to consume `settings.niche_settings[niche]` with hardcoded fallbacks. Sorting + limit driven by admin config.
- `AdminProducts.js`: search input, niche filter pills (all / anti-aging / skincare / cosmetics), status filter pills (all / active / inactive / TBL / live / low_stock), Add Product button + new-product editor, stock_qty + low_stock_threshold + sort_order inputs, up/down reorder buttons per row, delete button, stock-level badge per row.
- `AdminConcerns.js`: file upload for image (in addition to URL), niche dropdown (anti-aging / skincare / cosmetics).
- New nav link "Niche Customization" added to admin sidebar (`/admin/niches`).

**Validation**
- 13/13 backend tests passed (testing_agent_v3 iter 15) covering site-settings persistence, reorder, inventory fields, concern/category niche field, full admin product CRUD round-trip.
- All 3 niche home pages rendered via screenshots (full hero, strip, products, CTA).
- New admin page rendered via screenshot — all fields visible & functional.

## P0/P1/P2 backlog
### P0 (next)
- Wire stock_qty decrement into order creation flow (currently metadata only).
- Per-niche reviews / FAQ / dermatologist content management UI (currently only on Anti-Aging home, hardcoded copy).
- Per-niche banner carousel (currently single shared `banner_carousel`).

### P1
- Drag-and-drop reorder (currently up/down arrows on AdminProducts).
- Bulk admin actions: select-multiple → activate/deactivate/delete/move niche.
- Inline image cropper for hero uploads (force 16:9 ratio).
- Export catalog to CSV from admin.
- Per-niche trust-strip badges (currently hardcoded).

### P2
- Split `routes/products.py` (~1000 lines) into `products.py` / `combos.py` / `coupons.py` / `site_settings.py` / `before_after.py`.
- Replace global verify_auth helper with FastAPI Depends and unique mongo index on products.slug.
- Per-niche site_settings PATCH endpoint (avoid frontend overwriting whole `niche_settings`).
- Wire third-party integrations: Razorpay, SMTP, WhatsApp, Gemini Nano Banana for image gen, OpenAI for AI Studio.

## Integrations status
| Integration | Status | Notes |
| ----------- | ------ | ----- |
| Razorpay | Inactive | Key vars missing; gracefully skipped. |
| SMTP / Resend | Inactive | EmailReporter waits for env. |
| WhatsApp Business | Inactive | "credentials not fully configured" log. |
| Delhivery | Inactive | No key. |
| AI (OpenAI / Gemini) | Inactive | Studio loads but won't generate. |

## Test credentials
See `/app/memory/test_credentials.md`.
