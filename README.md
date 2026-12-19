# NIGHTBITEZZ — Cravings Don't Sleep

**NIGHTBITEZZ** is a futuristic, gaming-inspired full-stack late-night hostel snack ordering web application built with React, Three.js / React Three Fiber, Express.js, and MongoDB. Designed for college hostel residents operating during late-night hours (**10:00 PM – 3:00 AM IST**), it combines an interactive 3D storefront with real-time admin-to-customer synchronization, atomic inventory management, and Cash on Delivery (COD) hostel checkout.

## Key Features

- **3D & Gaming-Inspired Storefront (`client/`)**
  - Dark neon UI (`#050610` / `#0B1020`, neon purple `#A855F7`, electric blue `#00D9FF`, action orange `#FF762E`, Orbitron/Space Grotesk/Inter typography).
  - Lazy-loaded **Three.js / React Three Fiber** hero scene featuring the **NIGHTBITEZZ Cyber-Wolf Mascot**, floating 3D snack packages, neon moon, cyberpunk skyline, animated particles, and mouse parallax — with automatic lightweight 2D fallback on mobile and `prefers-reduced-motion`.
  - Interactive 3D product viewer, 3D tilt cards, GSAP scroll triggers, and Framer Motion cart drawer.

- **Real-Time Storefront Sync (SSE)**
  - Server-Sent Events (`GET /api/public/events`) push instant updates from the Admin Dashboard to all connected desktop and mobile browsers whenever product availability, stock, prices, categories, hostels, or store hours change.

- **Ordering, Customizations & Hostel-Only COD Checkout**
  - 34-item snack catalog across *Chips & Namkeen*, *Chocolates*, *Biscuits & Cookies*, *Instant Noodles*, *Cold Drinks*, and *Other Snacks*.
  - Toggleable **+₹10 Extra Cheese** add-on for noodle and pasta items (verified server-side).
  - Persistent MongoDB cart, configured hostel selector + room number checkout, mandatory **₹5 Hostel Drop Fee**, and **Cash on Delivery (COD) only**.
  - Overnight server-side store hours validation (`22:00 – 03:00` `Asia/Kolkata`) with manual admin overrides.

- **Isolated Admin Command Portal (`/admin/login` → `/admin/dashboard`)**
  - Separate admin JWT authentication (`nb_admin_token`) with strict RBAC (`401` unauthenticated, `403` for customer tokens), a **maximum 4-admin account cap**, optional Google Sign-In allowlist, and zero links exposed in customer navigation.
  - 10-module management console: **Overview (KPIs & Recharts)**, **Products (CRUD + image upload + instant Available/Unavailable toggle)**, **Categories**, **Inventory (atomic stock deductions, single-time cancellation restore & movement log)**, **Orders**, **Customers**, **Revenue Analytics**, **Hostel Management**, **Store Settings**, and **Authorized Admin Team**.

## Environment Variables (`server/.env`)

Copy `server/.env.example` to `server/.env` and configure:

- **Required**: `MONGODB_URI`, `JWT_CUSTOMER_SECRET`, `JWT_ADMIN_SECRET`, `CLIENT_URL`
- **Admin Seed**: `ADMIN_SEED_NAME`, `ADMIN_SEED_EMAIL`, `ADMIN_SEED_PASSWORD`
- **Optional Third-Party Integrations** (never simulated in production):
  - `GOOGLE_CLIENT_ID` / `ADMIN_ALLOWED_EMAILS` — Enables Google Sign-In
  - `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM_NUMBER` — Enables Phone + OTP login
  - `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM` — Enables password recovery emails
  - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` — Enables Cloudinary uploads (falls back to local `server/uploads/` if unset)

## Quick Start

1. Install dependencies:
   ```bash
   npm run install:all
   ```
2. Seed initial admin, store settings, hostels, categories, products, and inventory:
   ```bash
   npm run seed
   ```
3. Start backend & frontend in separate terminals:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
4. Run automated security, RBAC, store-hours, inventory, and ordering tests:
   ```bash
   npm test
   ```
