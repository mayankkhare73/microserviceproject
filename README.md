# MKProj - Microservice-based Application

A full-stack application with NestJS microservices (Product & Order management) and a Next.js client featuring a dynamic signup form with login/signup flow and protected dashboard.

## Project Structure

```
MKProj/
├── backend/
│   ├── product-service/    # Product Management Microservice (port 3001)
│   └── order-service/     # Order Management Microservice (port 3002)
├── frontend/              # Next.js client (port 3000)
└── README.md
```

## Prerequisites

- Node.js 18+
- npm

> **Note:** If you encounter npm cache/permission errors during install, try:
> `npm cache clean --force` and then re-run the install commands.

## Quick Start

### 1. Install Dependencies

```bash
# Install root dependencies (for concurrently)
npm install

# Install Product Service dependencies
cd backend/product-service && npm install && cd ../..

# Install Order Service dependencies  
cd backend/order-service && npm install && cd ../..

# Install Frontend dependencies
cd frontend && npm install && cd ..
```

Or use the convenience script:

```bash
npm run install:all
```

### 2. Run the Application

**Option A: Run all services at once (recommended)**

```bash
npm run start
```

**Option B: Run in separate terminals**

```bash
# Terminal 1: Product Service
npm run backend:product

# Terminal 2: Order Service  
npm run backend:order

# Terminal 3: Frontend
npm run frontend
```

**Option C: Run backend together, then frontend**

```bash
npm run backend:all   # Runs both Product and Order services
# Then in another terminal:
npm run frontend
```

### 3. Access the Application

- **Frontend:** http://localhost:3000
- **Product Service API:** http://localhost:3001
- **Order Service API:** http://localhost:3002

---

## Backend - NestJS Microservices

### Product Service (Port 3001)

**Endpoints:**
- `GET /products` - List all products
- `GET /products/:id` - Get product by ID
- `POST /products` - Create product
- `PATCH /products/:id` - Update product
- `DELETE /products/:id` - Delete product
- `POST /products/batch` - Get products by IDs (for Order service)

**Product Schema:** id, name, description, price, sku, stockQuantity, category, createdAt, updatedAt

**Storage:** In-memory (data resets on restart)

### Order Service (Port 3002)

**Endpoints:**
- `GET /orders` - List all orders
- `GET /orders/with-products` - List orders with product details (inter-service call)
- `GET /orders/:id` - Get order by ID
- `POST /orders` - Create order (validates products via Product Service)
- `PATCH /orders/:id` - Update order
- `DELETE /orders/:id` - Delete order

**Order Schema:** id, orderItems (productId, quantity, unitPrice), customerName, customerEmail, status, totalAmount, createdAt, updatedAt

**Storage:** In-memory (data resets on restart)

### Inter-Service Communication

The Order Service communicates with the Product Service via HTTP when:
- Creating an order: fetches product details and validates stock
- Listing orders with products: fetches product details for each order

---

## Frontend - Next.js Client

### Auth Flow

- **Signup** (`/`) - Single form with Full Name, Email, Password (required for login) + customizable fields. Creates account and logs in.
- **Login** (`/login`) - Sign in with email and password
- **Dashboard** - Protected; only accessible when logged in

### Dashboard (Protected)

Access at http://localhost:3000/dashboard after login. Sidebar navigation:

| Section | Description |
|---------|-------------|
| **Home** | Analytics - product count, order count |
| **Users** | All signup submissions (registered users) |
| **Products** | Create and view products |
| **Orders** | Create and view orders with product details |
| **Settings** | Customize signup form with live preview |
| **Signup Form** | Link to public signup page |
| **Logout** | Sign out |

### Form Customization (Settings)

- **UI-based editor** - Add/remove fields, change labels, field types (TEXT, LIST, RADIO), required/optional, options
- **Live preview** - Form preview updates in real-time on the same screen
- **Locked fields** - Full Name, Email, Password cannot be removed (required for login)

### Customizable Form Fields

Only additional fields are configurable. Locked fields (Full Name, Email, Password) are always present.

**Field Types:** `TEXT` | `LIST` (dropdown) | `RADIO`

### Data Storage

| Data | Storage |
|------|---------|
| Products | In-memory (backend) |
| Orders | In-memory (backend) |
| Users (auth) | localStorage |
| Signup submissions | localStorage |
| Form config | localStorage |

---

## Example Workflow

### 1. Sign Up & Access Dashboard

1. Go to http://localhost:3000
2. Fill the signup form (Full Name, Email, Password, Gender, etc.)
3. Click Sign Up → account created, logged in, redirected to dashboard

### 2. Create Product and Order

1. Ensure Product Service (3001) and Order Service (3002) are running
2. In dashboard, go to **Products** → Create Product
3. Go to **Orders** → Create Order, select product, enter customer details
4. View orders with product details

### 3. Customize Signup Form

1. In dashboard, go to **Settings**
2. Add/edit/remove fields, change types (e.g., Gender from LIST to RADIO)
3. See live preview update in real-time
4. Click Save Changes

---

## Tech Stack

**Backend:** NestJS, TypeScript, in-memory storage  
**Frontend:** Next.js 16, React 19, TypeScript, Material UI, React Hook Form, Zod  
**Auth:** localStorage-based (no backend auth)  
**Communication:** REST/HTTP between microservices
