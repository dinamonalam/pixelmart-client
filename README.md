# PixelMart — Client (Frontend)

**PixelMart** is a multi-vendor digital product marketplace where independent creators publish and sell website templates, UI kits, source code, graphics, illustrations, e-books, presentation templates, and creative assets.

## Live URL

- **Live Site (Vercel):** https://pixelmart-client-flax.vercel.app
- **Backend API (Render):** https://pixelmart-server-2.onrender.com
- **API Health Check:** https://pixelmart-server-2.onrender.com/api/health

## Key Features

- **Role-Based Workspaces:** Dedicated dashboards for **Buyer**, **Seller**, and **Admin** with strict server-backed authorization.
- **Public Storefront:** Hero with live marketplace search, Featured & Trending products, Featured Creators, Customer Reviews, Recently Added, How It Works, Become a Seller CTA, FAQ, and smooth Framer Motion transitions.
- **Server-Side Search, Filters, Sorting & Pagination:** URL-synced catalog filtering by category, price range, minimum rating, file type, and sorting (`newest`, `best_selling`, `price_asc`, `price_desc`).
- **Authentication:** Better Auth (email/password + optional Google OAuth) with persistent HTTP-only cookie sessions and protected route guards.
- **Cart, Checkout & Stripe:** Order summary with discounts/coupons, server-verified Stripe Checkout, and dedicated success/failed/cancelled pages.
- **Dynamic Analytics Dashboards:** Buyer purchase/download history, Seller sales/earnings (90% net / 10% platform commission) with Recharts visualizations, and Admin management panels for users, sellers, products, orders, payments, and reviews.
- **AI Product Finder:** Natural-language recommendation engine powered by the Express backend and Gemini API.
- **imgbb Image Uploads:** Direct profile/product image upload or URL input with live preview.

## Tech Stack & npm Packages

### Dependencies
- `next` (`^15.2.0`) — React framework with App Router
- `react` & `react-dom` (`^19.0.0`)
- `better-auth` (`^1.2.5`) — Authentication client
- `framer-motion` (`^12.4.7`) — Viewport & micro-interaction animations
- `recharts` (`^3.11.3`) — Dynamic dashboard charts & graphs
- `lucide-react` (`^0.475.0`) — Icons
- `sonner` (`^2.0.1`) — Toast notifications
- `zod` (`^3.24.2`) — Schema validation
- `class-variance-authority`, `clsx`, `tailwind-merge` — Styling utilities

### Dev Dependencies
- `typescript` (`^5.7.3`)
- `tailwindcss` & `@tailwindcss/postcss` (`^4.0.9`)
- `@types/node`, `@types/react`, `@types/react-dom`

## Environment Variables

Copy `.env.example` to `.env.local` and fill in your values:

**Local Development:**

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_IMGBB_API_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

**Production (Vercel — add as Type: `Config`, no trailing slash):**

```env
NEXT_PUBLIC_API_URL=https://pixelmart-server-2.onrender.com
NEXT_PUBLIC_SITE_URL=https://pixelmart-client-flax.vercel.app
NEXT_PUBLIC_IMGBB_API_KEY=your_imgbb_api_key
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_...
```

## Getting Started

```bash
npm install
npm run dev
```

Useful scripts:
- `npm run dev` — Start development server on `http://localhost:3000`
- `npm run typecheck` — Run TypeScript type checking
- `npm run build` — Build for production
- `npm run start` — Start production build
