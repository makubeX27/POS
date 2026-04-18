# 🛒 FreshMart POS System

A full-featured **Point of Sale + Inventory Management** system for grocery stores, built with **Next.js 14**, **Vercel Postgres**, and deployable on **Vercel** in minutes.

---

## ✨ Features

### POS Terminal
- 🔍 Real-time product search & barcode lookup
- 🗂️ Category filtering (8 grocery categories)
- 🛒 Shopping cart with quantity controls
- 💰 Discount application per transaction
- 💳 Multiple payment methods: Cash, Card, GCash
- 🧾 Change calculation with quick-amount buttons
- 🖨️ Printable receipt on checkout
- 📦 Automatic stock deduction on sale

### Inventory Management
- ➕ Add / Edit / Deactivate products
- 🏷️ Category assignment with color tags
- 📊 Stock level tracking with low-stock alerts
- 🔢 Barcode, cost price, selling price, and unit tracking
- ↕️ Sortable by name, stock, or price

### Dashboard
- 📈 Today's revenue & transaction count
- 📊 7-day weekly sales bar chart
- ⚠️ Low stock alert panel
- 🕐 Recent transactions feed

### Transaction History
- 📋 Full transaction log with expandable item details
- 📅 Date filtering
- 💵 Running revenue totals

---

## 🚀 Deploy to Vercel

### 1. Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/grocery-pos.git
git push -u origin main
```

### 2. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New Project**
2. Import your GitHub repo
3. Click **Deploy** (Vercel auto-detects Next.js)

### 3. Add Vercel Postgres

1. In your Vercel project → **Storage** tab
2. Click **Create Database** → Select **Postgres**
3. Name it (e.g., `freshmart-db`) and click **Create**
4. Vercel auto-injects all `POSTGRES_*` environment variables

### 4. Initialize the Database

1. Open your deployed app
2. Click **⚙️ Setup DB** in the top-right corner
3. Click **Initialize Database**
4. Done! 20 sample products are pre-loaded

---

## 💻 Local Development

```bash
# Clone the repo
git clone https://github.com/YOUR_USERNAME/grocery-pos.git
cd grocery-pos

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Fill in your Vercel Postgres credentials from your Vercel dashboard

# Run development server
npm run dev
```

Visit `http://localhost:3000`

---

## 🗄️ Database Schema

```sql
categories       -- Product categories with color/icon
products         -- SKUs with price, cost, stock levels
transactions     -- Sale records with payment info
transaction_items -- Line items per transaction
stock_adjustments -- Stock change audit log
```

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 14 (App Router) |
| Database | Vercel Postgres (PostgreSQL) |
| Styling | CSS Variables + Tailwind |
| Icons | Lucide React |
| Fonts | Sora + DM Mono (Google Fonts) |
| Deploy | Vercel |

---

## 📁 Project Structure

```
grocery-pos/
├── app/
│   ├── api/
│   │   ├── categories/       # GET, POST categories
│   │   ├── dashboard/        # GET stats & charts
│   │   ├── products/         # GET, POST, PUT, DELETE products
│   │   ├── setup/            # POST - initialize DB
│   │   └── transactions/     # GET, POST transactions
│   ├── globals.css
│   ├── layout.tsx
│   └── page.tsx              # Main app shell
├── components/
│   ├── Dashboard.tsx
│   ├── Inventory.tsx
│   ├── POSTerminal.tsx
│   ├── ReceiptModal.tsx
│   ├── SetupModal.tsx
│   └── TransactionHistory.tsx
├── lib/
│   └── db.ts                 # DB client + TypeScript types
├── scripts/
│   └── migrate.js            # Optional local migration
└── vercel.json
```

---

## 🎨 Customization

### Change store name
Edit `app/layout.tsx` and `components/ReceiptModal.tsx`

### Add categories
Use the Vercel Postgres dashboard or add a category form

### Change currency
Search for `formatPHP` in all files and update the symbol/format

### Tax rate
Pass `tax_rate` in the checkout body in `POSTerminal.tsx`

---

## 📄 License

MIT — free to use for personal and commercial projects.
