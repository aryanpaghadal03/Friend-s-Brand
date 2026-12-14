# Friend's Brand — Full-Stack Clothing E-Commerce Platform

A full-stack MERN fashion e-commerce web application built with **React 19**, **Vite**, **Tailwind CSS**, **Node.js**, **Express**, and **MongoDB (Mongoose)**. It includes a customer storefront, guest-to-user cart merging, coupon and GST checkout with atomic inventory tracking, Razorpay payment verification, and a role-protected Admin Operations Dashboard.

---

## Features

- **Storefront & Catalog**: Editorial homepage, collections showcase, server-backed filtering (category, collection, gender, size, color, price range, availability, search, sort, pagination), and color/size variant stock resolution.
- **Authentication & Security**: Registration/login with `bcryptjs` password hashing, short-lived JWT access tokens, SHA-256 hashed refresh-token rotation/revocation, profile & password updates, and `customer` / `staff` / `admin` role guards.
- **Shopping Bag & Checkout**: Persistent guest carts (`X-Cart-Session`) that automatically merge into user carts on sign-in, promo code validation (`FIRSTLIGHT`, `ATELIER500`), shipping threshold & 5% GST calculation, idempotent order creation, atomic variant stock deduction, stock restoration on order cancellation, Cash on Delivery (COD), and Razorpay payment/webhook HMAC verification.
- **Customer Engagement**: Persistent wishlist, verified-purchase product reviews, and contact inquiry submissions.
- **Admin Operations Console (`/admin`)**: Overview KPIs, product & variant CRUD, real-time variant inventory stock adjustments, order fulfillment status updates, review moderation, customer inquiry replies, promotional coupon management, and customer directory.

---

## Tech Stack

- **Frontend**: React 19, Vite 6, Tailwind CSS v4, React Router v7, Axios, Lucide React
- **Backend**: Node.js (20+), Express 4, Mongoose 8, JWT (`jsonwebtoken`), `bcryptjs`, `cors`, `dotenv`, Razorpay SDK, Cloudinary SDK
- **Database**: MongoDB (local or MongoDB Atlas)

---

## Project Structure

```text
Clouth_Selling-main/
├── backend/
│   ├── middleware/       # JWT auth & admin/staff guards
│   ├── models/           # Mongoose schemas (User, Product, Category, Collection, Cart, Order, Coupon, Wishlist, Review, Contact, RefreshToken)
│   ├── routes/           # Express API routes (/api/v1/*)
│   ├── utils/            # Response serializers
│   ├── .env.example
│   ├── package.json
│   ├── seed.js           # Database seed script
│   └── server.js         # Express entry point
├── frontend/
│   ├── public/           # Static assets, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── components/   # Layout & ProductCard
│   │   ├── context/      # AuthContext & CartContext
│   │   ├── pages/        # Storefront, Account, Checkout, AdminDashboard
│   │   └── services/     # Axios client with token refresh interceptor
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json       # SPA routing rewrites for Vercel
│   └── vite.config.js
├── .gitignore
└── README.md
```

---

## Local Setup

### Prerequisites

- **Node.js** 20+
- **MongoDB** running locally (`mongodb://localhost:27017`) or a **MongoDB Atlas** connection string

### 1. Backend Setup

```bash
cd backend
npm install
copy .env.example .env    # On macOS/Linux: cp .env.example .env
npm run seed              # Seeds categories, collections, users, products, orders & coupons
npm run dev               # Starts API server on http://localhost:4000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
copy .env.example .env    # On macOS/Linux: cp .env.example .env
npm run dev               # Starts Vite dev server on http://localhost:5173
```

Open:
- **Storefront**: http://localhost:5173
- **API Health Check**: http://localhost:4000/health

---

## Seeded Test Accounts & Promo Codes

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@friendsbrand.com` | `admin123456` |
| **Staff** | `staff@friendsbrand.com` | `password123` |
| **Customer** | `customer@example.com` | `password123` |

- **Promo Codes**: `FIRSTLIGHT` (15% off, min order Rs. 2,500) · `ATELIER500` (Rs. 500 off, min order Rs. 3,000)

---

## API Endpoints (`/api/v1`)

- **Auth**: `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`, `PUT /auth/profile`, `PUT /auth/password`
- **Catalog**: `GET /products`, `GET /products/:id`, `GET /categories`, `GET /collections` (+ admin `POST|PUT|DELETE`)
- **Cart**: `GET /cart`, `POST /cart/items`, `PUT /cart/items/:itemId`, `DELETE /cart/items/:itemId`, `DELETE /cart`
- **Orders & Payments**: `POST /orders`, `GET /orders`, `GET /orders/:id`, `PUT /orders/:id/status`, `POST /coupons/validate`, `POST /payments/create`, `POST /payments/verify`, `POST /payments/webhook`
- **Engagement**: `GET|POST|DELETE /wishlist`, `GET|POST /products/:productId/reviews`, `POST /contact`
- **Admin Console**: `GET /admin/dashboard`, `/admin/orders`, `/admin/products`, `/admin/inventory`, `/admin/customers`, `/admin/contacts`, `/admin/reviews`, `/admin/coupons`

---

## Deployment

### 1. Database (MongoDB Atlas)
Create a MongoDB Atlas cluster and copy the connection URI into `DATABASE_URL`.

### 2. Backend (Render / Railway / VPS)
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `npm start`
- **Health Check Path**: `/health`
- **Environment Variables**:
  ```env
  ENVIRONMENT=production
  DATABASE_URL=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/clothing-shop
  JWT_SECRET_KEY=<long-random-secret>
  JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30
  JWT_REFRESH_TOKEN_EXPIRE_DAYS=14
  FRONTEND_URL=https://your-frontend.vercel.app
  RAZORPAY_KEY_ID=
  RAZORPAY_KEY_SECRET=
  RAZORPAY_WEBHOOK_SECRET=
  ```
- Note: `ENVIRONMENT=production` enforces that `JWT_SECRET_KEY` is changed from the development default.

### 3. Frontend (Vercel)
- **Root Directory**: `frontend`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
- **Environment Variables**:
  ```env
  VITE_API_URL=https://your-backend-api.onrender.com/api/v1
  VITE_RAZORPAY_KEY_ID=<your-public-key-optional>
  ```
- `frontend/vercel.json` is configured for client-side React Router rewrites.
- Before public launch, update the placeholder domain (`friends-brand.example`) in `frontend/index.html`, `frontend/public/robots.txt`, and `frontend/public/sitemap.xml`.
