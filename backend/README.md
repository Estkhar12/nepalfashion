# Nepal Fashion KTM — Backend API (Node.js + Express + MongoDB)

REST API backend powering the Nepal Fashion KTM public storefront and Admin Management Portal.

## Step-by-Step Setup

1. **Install dependencies**:
   ```bash
   cd backend
   npm install
   ```
2. **Configure environment variables**:
   Edit `backend/.env` (created from `.env.example`) with your `MONGO_URI` and `JWT_SECRET`.
3. **Seed initial data** (creates default Admin account, 6 fashion collections, coupons, customers, sample orders, and Nepal store PAN settings):
   ```bash
   npm run seed
   ```
4. **Run the server**:
   ```bash
   npm run dev   # development with auto-reload
   npm start     # production
   ```

## API Endpoints

### Health
- `GET /api/health` — API health check

### Authentication (`/api/auth`)
- `POST /api/auth/login` — Login with `{ email, password }`, returns JWT Bearer token
- `GET /api/auth/me` — *(Protected)* Get logged-in admin profile
- `PUT /api/auth/password` — *(Protected)* Update admin password

### Products (`/api/products`)
- `GET /api/products?search=&category=&stock=` — List products
- `GET /api/products/:id` — Get single product by `_id` or `slug`
- `POST /api/products` — *(Protected)* Create product
- `PUT /api/products/:id` — *(Protected)* Update product
- `DELETE /api/products/:id` — *(Protected)* Delete product

### Orders & Invoices (`/api/orders`)
- `POST /api/orders` — Place an order (validates stock & coupon, decrements stock, upserts Customer CRM)
- `GET /api/orders?search=&status=&paymentMethod=&page=&limit=` — *(Protected)* List orders
- `GET /api/orders/:id` — *(Protected)* Get order details
- `GET /api/orders/:id/invoice` — *(Protected)* Generate Nepal Tax Invoice payload with PAN & VAT
- `PATCH /api/orders/:id/status` — *(Protected)* Update `orderStatus` / `paymentStatus`
- `DELETE /api/orders/:id` — *(Protected)* Delete order

### Discounts & Coupons (`/api/discounts`)
- `POST /api/discounts/validate` — Validate coupon code against subtotal
- `GET /api/discounts` — *(Protected)* List all coupons
- `POST /api/discounts` — *(Protected)* Create coupon
- `PATCH /api/discounts/:id/toggle` — *(Protected)* Toggle active state
- `DELETE /api/discounts/:id` — *(Protected)* Delete coupon

### Customers CRM (`/api/customers`)
- `GET /api/customers?search=&tier=` — *(Protected)* List customers
- `GET /api/customers/:id` — *(Protected)* Get customer profile & order history
- `PUT /api/customers/:id` — *(Protected)* Update customer details

### Reports & Analytics (`/api/reports`)
- `GET /api/reports/overview` — *(Protected)* KPIs, low-stock alerts, 7-day sales chart, recent orders
- `GET /api/reports/sales?period=weekly|monthly|yearly` — *(Protected)* MongoDB aggregation turnover & category breakdown
- `GET /api/reports/export/csv` — *(Protected)* Download orders as `.csv`

### Store & Tax Settings (`/api/settings`)
- `GET /api/settings` — Public store profile, delivery fees, announcement banner
- `PUT /api/settings` — *(Protected)* Update PAN, VAT, delivery fees, contact details, banner text
