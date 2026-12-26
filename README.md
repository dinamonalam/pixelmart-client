# PixelMart — Client

PixelMart is a multi-vendor marketplace where creators sell digital products (templates, UI kits, source code, graphics, e-books) and customers discover, buy, and securely download them.

## Live URLs

- **Live Site:** https://pixelmart-client-flax.vercel.app
- **Backend API:** https://pixelmart-server-2.onrender.com
- **Server Repo:** https://github.com/dinamonalam/pixelmart-server

> The backend is on Render's free tier, so the first request may take 30–60 seconds.

## Key Features

- Buyer, Seller, and Admin dashboards with role-based access
- Server-side search, filters, sorting, and pagination synced with the URL
- Better Auth (email/password + Google) with persistent sessions
- Cart, checkout, and Stripe payments verified by the server
- Become a Seller application with admin approval
- Verified-purchase reviews
- Dashboard charts with real aggregated data (90% seller / 10% platform commission)
- AI product finder powered by Gemini through the Express backend
- Fully responsive, with Framer Motion animations

## npm Packages

`next`, `react`, `react-dom`, `better-auth`, `framer-motion`, `recharts`, `lucide-react`, `sonner`, `zod`, `class-variance-authority`, `clsx`, `tailwind-merge`, `tailwindcss`, `@tailwindcss/postcss`, `postcss`, `typescript`, `@types/node`, `@types/react`, `@types/react-dom`

## Getting Started

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Environment Variables

```env
NEXT_PUBLIC_API_URL=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_IMGBB_API_KEY=
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=
```

> Backend secrets (`MONGODB_URI`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `GEMINI_API_KEY`) are configured only in the Express server repository.

## Authentication

The client uses Better Auth for cookie-based sessions. The Express server verifies the session and role on every protected request; see the [server README](https://github.com/dinamonalam/pixelmart-server#readme) and [`AUTH_VERIFICATION.md`](https://github.com/dinamonalam/pixelmart-server/blob/main/docs/AUTH_VERIFICATION.md) for details.
