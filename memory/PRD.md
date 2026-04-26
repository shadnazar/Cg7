# Celesta Glow — Built from CG4 Repo

## Original Problem Statement
> https://github.com/shadnazar/CG4.git, build it by analysing repo

## Status — April 26, 2026 — Round 2: niche cards + smart cart recommendations
- Niche cards on PC now use `lg:aspect-[2/1]` so the full image renders without cropping (previously `[16/7]` was too short).
- Cart page now shows a niche/concern/category-aware "You may also like" strip (replaces generic "Frequently Bought Together"). Algorithm: +4 same category, +3 shared concern, +2 same niche, +1 recently-viewed (recently-viewed list is captured by ProductDetailPage and stored in sessionStorage). Falls back to same-niche bestsellers, then most-reviewed overall.
- Verified end-to-end: adding `anti-aging-serum` to cart surfaces Vitamin C Glow Serum, Pore Refiner Serum, Hydra-Boost Toner, Under Eye Cream, SPF 50 Sunscreen, Anti-Aging Night Cream.

## Status — April 26, 2026
Repo cloned and bootstrapped successfully on Emergent platform. Site is live and serving all 17 seeded products.

## What's Implemented (already in the repo)
- React 19 + FastAPI + MongoDB e-commerce stack for Celesta Glow (Indian skincare brand)
- Three-niche structure: Anti-Aging (`/`), Skincare (`/skincare`), Cosmetics (`/cosmetics`)
- 17 products + 21 active categories + 8 concerns + 3 niches + 4 combos seeded automatically on startup
- Pages: Homepage, Shop, Categories, Routine builder, Product Detail, Cart, Checkout, Order Success, Track Order, Blog list/post, Search, Account, Consultation, About, Contact, Terms, Privacy, Refund/Shipping policies, Landing-page funnel
- Admin panel (`/admin`): Dashboard, Orders, Products (TBL/preorder + Banner Carousel manager), Concerns, Customers, Employees, Blogs, Locations, AI Studio, Consultations, User Journey, WhatsApp, Referrals, Landing pages, Retention
- Employee portal (`/employee/login`) with permission-based access
- TBL (To-Be-Launched) system with 25-day countdown + preorder for 4 of the 5 flagship products
- Multi-banner hero carousel managed from admin (autoplay 2000ms default)
- Full responsive layout (mobile + tablet + desktop)
- Razorpay (test keys), SMTP order confirmation, Delhivery, WhatsApp service, referral program, AI blog generation

## Bootstrap Done This Session
- Cloned `shadnazar/CG4` into `/app`
- Restored protected `MONGO_URL`, `DB_NAME`, `REACT_APP_BACKEND_URL`
- Added required env vars: `ADMIN_PASSWORD`, `RAZORPAY_KEY_ID/SECRET`, `SMTP_*`, `BUSINESS_EMAIL`, `DELHIVERY_*`, `WHATSAPP_*` (mocked dummy values)
- Wired real Emergent LLM key for AI features
- Installed all backend (`pip install -r requirements.txt`) and frontend (`yarn install`) dependencies
- Cleared frontend webpack cache and restarted services via supervisor
- Verified backend: `GET /api/products` returns 17 products; site-settings returns 3 banners; all migrations ran cleanly
- Verified frontend: site loads at preview URL with three-niche hero cards, hero banner, trust strip, products

## Tech Stack
- Frontend: React 19, react-router-dom v7, Tailwind, Radix UI, lucide-react, embla, recharts
- Backend: FastAPI 0.110, motor (MongoDB), razorpay, emergentintegrations, python-jose, passlib
- DB: MongoDB (collections: niches, concerns, categories, products, combos, orders, blogs, locations, customers, employees, landing_pages, etc.)

## Mocked / Placeholder
- Razorpay, SMTP, Delhivery, WhatsApp creds are MOCKED dummy values in `/app/backend/.env`
- Routine generation is a MOCKED category-pick simulation
- Selfie upload is captured but NOT analyzed
- Customer account auth is CLIENT-SIDE ONLY (localStorage)
- Most product images are Unsplash placeholders

## Credentials
- Admin: password `celestaglow2024` at `/admin`
- Employees: `orderteam` / `VclhxCbJ`, `testadmin` / `TestPass123` at `/employee/login`
- Customer (`/account`): any 10-digit phone + 4+ char password

## Backlog
### P1
- Real backend auth for `/account` (`/api/customers/login` with bcrypt + JWT)
- Real LLM-based routine + selfie analysis
- Real packaging photography for the 17 products
- Cosmetics niche page banner artwork
- Cart and Checkout page UI redesign

### P2
- Order Success page Meta Pixel + Google Ads conversion ID wiring
- `/category/:slug` graceful empty state for all 21 active categories

### P3 — Growth
- "For You" personalized strip
- Wishlist persistence
- Subscribe & Save monthly auto-reorder

## Next Action Items
- Provide real Razorpay / SMTP / Delhivery / WhatsApp creds to enable payments, shipping and messaging end-to-end
- Provide real product photography to replace Unsplash placeholders
- Decide which P1 item to tackle next
