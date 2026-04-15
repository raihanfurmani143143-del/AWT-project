# 📚 BookShelf — Full MERN Book Selling Site

A complete MERN stack bookstore with admin dashboard, user storefront, cart, orders, and more.

---

## 🔐 Login Credentials (Single Login Page for Both Roles)

Both Admin and User log in from the **same page**: `http://localhost:5173/login`

| Role  | Email             | Password   | Redirects To       |
|-------|-------------------|------------|--------------------|
| Admin | admin@demo.com    | admin123   | /admin (Dashboard) |
| User  | user@demo.com     | demo123    | / (Storefront)     |

> The login page includes **one-click demo buttons** to auto-fill credentials.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally (or update `MONGODB_URI` in `backend/.env`)

### Step 1 — Install dependencies

```bash
# From the project root:
npm run install:all
```

Or manually:
```bash
cd backend && npm install
cd ../frontend && npm install
```

### Step 2 — Seed the database (creates users + 16 books)

```bash
cd backend
node seed.js
```

Output:
```
✅ Connected to MongoDB
🗑️  Cleared existing data
👤 Created users: admin@demo.com / admin123  |  user@demo.com / demo123
📚 Created 16 books
✅ Seed complete!
```

### Step 3 — Run both servers

```bash
# From root (runs both backend + frontend concurrently):
npm run dev
```

Or separately:
```bash
# Terminal 1 — Backend (port 5000)
cd backend && npm run dev

# Terminal 2 — Frontend (port 5173)
cd frontend && npm run dev
```

### Step 4 — Open in browser

- **Storefront**: http://localhost:5173
- **Admin Panel**: http://localhost:5173/login → login as admin

---

## 🎯 Features

### Admin Dashboard (`/admin`)
- 📊 **Overview** — Revenue chart, genre stats, order breakdown, recent orders
- 📚 **Books** — Add / Edit / Delete books with image URL, description, price, stock, tags
- 📦 **Orders** — View all orders, update order status (processing → delivered)
- 👥 **Users** — View all registered users
- 🎟️ **Coupons** — Create and manage discount coupons

### User Storefront
- 🏠 Home with featured, bestsellers, new arrivals
- 📖 Books listing with search, genre filter, price sort
- 🛒 Cart with quantity controls
- 💳 Checkout with address + COD/Card payment
- 📦 Order history and tracking
- ❤️ Wishlist
- 👤 Profile management

---

## 📁 Project Structure

```
bookshelf/
├── backend/
│   ├── models/          # User, Book, Order, Review, Coupon
│   ├── routes/          # auth, books, orders, users, cart, analytics, coupons, reviews
│   ├── middleware/       # JWT auth, adminOnly guard
│   ├── seed.js          # Database seeder
│   ├── server.js        # Express app
│   └── .env             # Environment config
└── frontend/
    ├── src/
    │   ├── pages/        # Home, Books, BookDetail, Cart, Checkout, Admin, Auth, ...
    │   ├── components/   # Navbar, Footer, BookCard, ...
    │   ├── context/      # AuthContext, CartContext
    │   └── utils/        # Axios API client
    └── vite.config.js    # Dev proxy → localhost:5000
```

---

## 🔧 Environment Variables (`backend/.env`)

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/bookshelf
JWT_SECRET=bookshelf_super_secret_key_2024
JWT_EXPIRE=7d
NODE_ENV=development
```

---

## 📚 Pre-loaded Books (16 total)

The seed creates these books across multiple genres:
- The Midnight Library, Atomic Habits, Dune, Sapiens, The Alchemist
- To Kill a Mockingbird, A Brief History of Time, The Psychology of Money
- Project Hail Mary, 1984, The Name of the Wind, Clean Code
- The Great Gatsby, Thinking Fast and Slow, The Hobbit, Steve Jobs

