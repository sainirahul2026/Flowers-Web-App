# Bloom & Bliss — Premium Flower Shop E-Commerce Web Application

A full-stack luxury floral boutique e-commerce platform built with React, Vite, Tailwind CSS, Material UI, Framer Motion, Node.js, Express, and MongoDB.

## Features

### Customer Storefront
- **18-Section Editorial Homepage**: Announcement bar, responsive header with custom botanical SVG logo, live search bar, account/wishlist/cart icons, dynamic hero banner, 11-category showcase, best sellers, premium bouquets, Wedding Varmala collection, bridal garlands & floral jewellery, trending creations, seasonal offers with 1-click coupon copy, interactive Bouquet & Garland Customizer, testimonials, Pixabay-powered floral gallery, newsletter subscription, and luxury footer.
- **Complete Shopping Experience**: Search, category filtering, price range filtering, occasion filtering, sorting, multi-image product detail pages with care guides & patron reviews, persistent MongoDB + guest cart & wishlist, coupon codes (`BLOOM15`, `ROYAL20`, `VARMALA10`), scheduled delivery date & time slots, order tracking stepper, and order cancellation.
- **Bespoke Floral Studio**: Interactive custom bouquet & Varmala builder with live pricing and atelier request submission.

### Protected Admin Atelier (`/admin`)
- **Overview & Analytics**: Revenue chart, KPI cards (revenue, orders, customers, products), order stage breakdown, low-stock alerts, and recent orders table.
- **Catalog & Inventory**: Add, edit, and delete products; inline stock adjustment; upload images via Cloudinary (or local `/uploads` fallback); browse and pick photography via the backend Pixabay proxy.
- **Operations**: Manage categories, orders & delivery statuses, customers, promo coupons, review moderation, homepage banners, and custom flower orders.

### Security & Integrations
- **JWT Authentication** & `bcryptjs` password hashing with role-based admin authorization (`customer`, `admin`).
- **Rate Limiting & Helmet** HTTP security headers and `express-validator` input validation.
- **Pixabay API Proxy** (`/api/pixabay/*`): Keeps `PIXABAY_API_KEY` strictly on the server with caching and curated studio fallbacks.
- **Razorpay Gateway**: Server-side order creation and HMAC-SHA256 signature verification (`/api/payments/create-order`, `/api/payments/verify`), alongside Cash/UPI on Delivery.

---

## Project Structure

```text
Flowers-Web-App/
├── backend/
│   ├── src/
│   │   ├── config/        # MongoDB, Cloudinary, Razorpay helpers
│   │   ├── controllers/   # REST API controllers
│   │   ├── middleware/    # Auth, RBAC, validation, rate limiting, multer uploads
│   │   ├── models/        # User, Product, Category, Cart, Order, Payment, Wishlist, Review, Coupon, Banner, CustomOrder, Newsletter
│   │   ├── routes/        # Express route modules
│   │   ├── services/      # Pixabay image service
│   │   ├── utils/         # JWT, slugify, database seeder
│   │   └── server.js
│   └── .env.example
└── frontend/
    ├── public/images/     # Curated luxury floral assets
    ├── src/
    │   ├── api/           # Axios client
    │   ├── components/    # Header, Footer, ProductCard, CartDrawer, BouquetBuilder, PixabayPicker
    │   ├── context/       # Auth, Cart, Wishlist, Toast providers
    │   ├── pages/         # Storefront & Admin Dashboard pages
    │   └── theme/         # Material UI luxury theme
    └── .env.example
```

---

## Quick Start

### 1. Prerequisites
- Node.js `v18+` (verified on `v22.20.0`)
- MongoDB `v6+` (verified on `v8.0.13`)

### 2. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and update values as needed:
```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/bloom_and_bliss
JWT_SECRET=your_long_random_secret
PIXABAY_API_KEY=optional_pixabay_key
RAZORPAY_KEY_ID=optional_razorpay_key_id
RAZORPAY_KEY_SECRET=optional_razorpay_key_secret
CLOUDINARY_CLOUD_NAME=optional_cloud_name
CLOUDINARY_API_KEY=optional_cloudinary_api_key
CLOUDINARY_API_SECRET=optional_cloudinary_api_secret
```

### 3. Start MongoDB, Install Dependencies & Seed Database
```bash
# Terminal 1: Start local MongoDB (uses backend/.mongodb-data)
cd backend
npm run db

# Terminal 2: Backend API
cd backend
npm install
npm run seed   # Only needed once on a fresh database
npm run dev

# Terminal 3: Frontend
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173` in your browser.

### Demo Accounts (Seeded)
- **Customer**: `ananya@example.com` / `Customer@123`
- **Admin**: `admin@bloomandbliss.com` / `Admin@123`
- **Promo Codes**: `BLOOM15` (15% off), `ROYAL20` (20% off), `VARMALA10` (₹750 off)
