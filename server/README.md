# Rubel Auto - Backend API Server

[![Node.js](https://img.shields.io/badge/Node.js-v18+-green.svg?logo=node.js)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.18+-lightgrey.svg?logo=express)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose%206.11+-brightgreen.svg?logo=mongodb)](https://www.mongodb.com/)
[![Helmet](https://img.shields.io/badge/Security-Helmet%20CSP-blue.svg?logo=shield)](https://helmetjs.github.io/)
[![Vercel](https://img.shields.io/badge/Deploy-Vercel%20Node-black.svg?logo=vercel)](https://vercel.com/)

The backend server for the **Rubel Auto** Dealership & Showroom Management System. Built on Node.js and Express.js with MongoDB (via Mongoose ODM), it exposes a robust RESTful API handling vehicle inventory, installment credit tracking, financial accounting, lead conversions, supplier transactions, and multi-showroom staff access control.

---

## Table of Contents

- [Server Architecture](#server-architecture)
- [Directory Structure](#directory-structure)
- [Environment Configuration](#environment-configuration)
- [Middlewares & Security Pipeline](#middlewares--security-pipeline)
- [Database & Mongoose Models](#database--mongoose-models)
- [REST API Reference](#rest-api-reference)
  - [Authentication & Users (`/api/user`)](#authentication--users-apiuser)
  - [Customer Management (`/api/customer`)](#customer-management-apicustomer)
  - [Installments & Collections (`/api/installment`)](#installments--collections-apiinstallment)
  - [Stock & Inventory (`/api/stock`)](#stock--inventory-apistock)
  - [Products & Catalog (`/api/product`)](#products--catalog-apiproduct)
  - [Spare Parts Inventory (`/api/parts`)](#spare-parts-inventory-apiparts)
  - [Suppliers & Supplier Payments (`/api/supplier`)](#suppliers--supplier-payments-apisupplier)
  - [Leads Pipeline (`/api/lead`)](#leads-pipeline-apilead)
  - [Showrooms (`/api/showroom`)](#showrooms-apishowroom)
  - [Accounts & Banking (`/api/account`)](#accounts--banking-apiaccount)
  - [Income Records (`/api/income`)](#income-records-apiincome)
  - [Cost & Expense Records (`/api/cost`)](#cost--expense-records-apicost)
  - [Document Management (`/api/document`)](#document-management-apidocument)
- [NPM Scripts](#npm-scripts)
- [Local Development Setup](#local-development-setup)
- [Deployment](#deployment)

---

## Server Architecture

```
                       ┌────────────────────────┐
                       │   Client (HTTP / SPA)  │
                       └───────────┬────────────┘
                                   │ HTTP Request (JSON / urlencoded)
                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│ Express Server (index.js)                                              │
│                                                                        │
│   ├── Static Assets (/public, ./client/dist)                           │
│   ├── Helmet Content Security Policy (CSP)                             │
│   ├── CORS Handler                                                     │
│   ├── Morgan HTTP Request Logger ('dev')                               │
│   └── Body Parsers (express.json, express.urlencoded)                  │
│                                                                        │
│   └── Route Dispatcher (routers/routes.js)                             │
│         ├── /api/user         ──▶ userController                       │
│         ├── /api/customer     ──▶ customerController                   │
│         ├── /api/installment  ──▶ installmentController                │
│         ├── /api/stock        ──▶ stockController                      │
│         ├── /api/product      ──▶ productController                    │
│         ├── /api/parts        ──▶ partsController                      │
│         ├── /api/supplier     ──▶ supplierController                   │
│         ├── /api/lead         ──▶ leadController                       │
│         ├── /api/showroom     ──▶ showroomController                   │
│         ├── /api/account      ──▶ accountsController                   │
│         ├── /api/income       ──▶ incomeController                     │
│         ├── /api/cost         ──▶ costController                       │
│         └── /api/document     ──▶ documentController                   │
│                                                                        │
│   └── Error Handler Middleware (500 fallback & custom errors)          │
└──────────────────────────────────┬─────────────────────────────────────┘
                                   │ Mongoose ODM
                                   ▼
                       ┌────────────────────────┐
                       │  MongoDB (Atlas/Local) │
                       │       rubelautoDB      │
                       └────────────────────────┘
```

---

## Directory Structure

```
server/
├── config/
│   └── dbConnection.js         # Mongoose connection logic with environment fallback
├── controllers/
│   ├── accounts.js             # Financial accounts & bank ledger controller
│   ├── cost.js                 # Expense and operating cost controller
│   ├── customer.js             # Customer registration, status, and ledger logic
│   ├── document.js             # Document uploads and attachment records
│   ├── income.js               # Revenue collection controller
│   ├── installment.js          # Installment scheduling and repayment tracking
│   ├── lead.js                 # Customer lead capture and conversion controller
│   ├── Parts.js                # Spare parts inventory and purchase controller
│   ├── product.js              # Vehicle catalog and model pricing controller
│   ├── showroom.js             # Multi-showroom branch controller
│   ├── stock.js                # Chassis/Engine serial vehicle inventory controller
│   ├── supplier.js             # Supplier registration & payment records controller
│   ├── user.js                 # Staff directory, role binding, and approvals
│   └── userController.js       # Additional user helper controller logic
├── middlewares/
│   ├── errorHandler.js         # Centralized error handler returning JSON errors
│   └── middlewares.js          # Middleware aggregator (CORS, Morgan, Body Parser)
├── models/
│   ├── accounts.js             # Bank and cash accounts schema
│   ├── Cost.js                 # Cost records schema
│   ├── Customers.js            # Customer & vehicle purchase ledger schema
│   ├── Income.js               # Income records schema
│   ├── Installment.js          # Installment breakdown and collection schema
│   ├── Leads.js                # Lead contact schema
│   ├── PartsPurchase.js        # Spare parts stock and transaction schema
│   ├── Products.js             # Vehicle models schema
│   ├── Showroom.js             # Showroom locations schema
│   ├── Stocks.js               # Individual unit vehicle stock schema
│   ├── SuplierPayment.js       # Supplier payment history schema
│   ├── Supplier.js             # Supplier profile schema
│   └── Users.js                # System staff and authentication records schema
├── routers/
│   ├── account.js              # /api/account router
│   ├── cost.js                 # /api/cost router
│   ├── customer.js             # /api/customer router
│   ├── document.js             # /api/document router
│   ├── income.js               # /api/income router
│   ├── installment.js          # /api/installment router
│   ├── lead.js                 # /api/lead router
│   ├── parts.js                # /api/parts router
│   ├── product.js              # /api/product router
│   ├── routes.js               # Main route registry mounting all API modules
│   ├── showroom.js             # /api/showroom router
│   ├── stock.js                # /api/stock router
│   ├── supplier.js             # /api/supplier router
│   └── user.js                 # /api/user router
├── .env                        # Server environment variables (ignored by Git)
├── index.js                    # Server entrypoint and express initialization
├── package.json                # Server dependencies and scripts
└── vercel.json                 # Vercel serverless deployment configuration
```

---

## Environment Configuration

Create a `.env` file in the `server/` root directory:

```env
# Application Port
PORT=3300

# Environment Mode (development | production)
NODE_ENV=development

# Database Configuration
DATABASE_LOCAL=mongodb://localhost:27017
DATABASE_PROD=mongodb+srv://<db_username>:<db_password>@cluster0.mongodb.net/?retryWrites=true&w=majority
DATABASE_PRODUCTION_USERNAME=your_atlas_username
DATABASE_PRODUCTION_PASSWORD=your_atlas_password
DB_NAME=rubelautoDB

# Client Origins (CORS & CSP)
CLIENT=https://rubelauto.vercel.app
LOCAL_CLIENT=http://localhost:3000

# Security Secrets
ACCESS_TOKEN_SECRET=your_jwt_access_token_secret_key
```

### Environment Variables Breakdown

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Local port the HTTP server binds to | `3300` |
| `NODE_ENV` | Running environment mode (`production` uses `DATABASE_PROD`) | `development` |
| `DATABASE_LOCAL` | MongoDB local connection string | `mongodb://localhost:27017` |
| `DATABASE_PROD` | MongoDB Atlas URI containing `<db_username>` & `<db_password>` placeholders | `mongodb+srv://...` |
| `DATABASE_PRODUCTION_USERNAME` | Username injected into `DATABASE_PROD` at runtime | Atlas username |
| `DATABASE_PRODUCTION_PASSWORD` | Password injected into `DATABASE_PROD` at runtime | Atlas password |
| `DB_NAME` | MongoDB database name | `rubelautoDB` |
| `CLIENT` | Allowed production client origin for CORS and CSP directives | Production domain |
| `LOCAL_CLIENT` | Allowed local client URL for local development | `http://localhost:3000` |
| `ACCESS_TOKEN_SECRET` | Secret key for JWT verification and token signing | Strong 256-bit string |

---

## Middlewares & Security Pipeline

The server registers security and utility middlewares inside `index.js` and `middlewares/middlewares.js`:

1. **Helmet Content Security Policy (`helmet.contentSecurityPolicy`)**:
   - Restricts executable scripts and resource loads to safe origins (`'self'`, Google Analytics, Google Tag Manager, Google Identity Toolkit for Firebase).
2. **Cross-Origin Resource Sharing (`cors()`)**:
   - Enables secure API calls from frontend client applications.
3. **Morgan HTTP Logger (`morgan('dev')`)**:
   - Outputs color-coded HTTP method, status code, response time, and content length for every incoming request in the console.
4. **Body Parsers**:
   - `express.json()` to parse incoming JSON payloads.
   - `express.urlencoded({ extended: false })` to parse URL-encoded query and body data.
5. **Static File Serving**:
   - Serves files from `public/` and built production SPA files from `./client/dist/`.
6. **Centralized Error Handler (`middlewares/errorHandler.js`)**:
   - Catches unhandled errors and ensures uniform JSON error responses:
     ```json
     {
       "success": false,
       "status": 500,
       "message": "Error details..."
     }
     ```

---

## Database & Mongoose Models

The database connects via `config/dbConnection.js` with `strictQuery` disabled. Core schemas include:

| Model File | Collection / Entity | Key Fields & Responsibilities |
| :--- | :--- | :--- |
| `models/Users.js` | Staff & Users | `name`, `email`, `role`, `showroom`, `isApproved`, `phone`, `avatar` |
| `models/Customers.js` | Customer & Sales | `cardNo`, `name`, `phone`, `fatherName`, `address`, `guarantor`, `vehicleId`, `saleType`, `status` (`running`, `seized`, `paid`, `return`) |
| `models/Installment.js` | Installment Ledger | `cardNo`, `installmentNo`, `amount`, `paymentDate`, `paidAmount`, `fine`, `waiver`, `collector` |
| `models/Stocks.js` | Unit Vehicle Stock | `model`, `chassisNo`, `engineNo`, `color`, `showroom`, `status` (`available`, `sold`, `transferred`), `purchasePrice` |
| `models/Products.js` | Vehicle Catalog | `brand`, `modelName`, `cc`, `price`, `description`, `colors` |
| `models/PartsPurchase.js` | Spare Parts | `partName`, `partNo`, `quantity`, `unitPrice`, `supplier`, `showroom` |
| `models/Supplier.js` | Vendors & Suppliers | `name`, `company`, `phone`, `address`, `balance`, `supplierType` |
| `models/SuplierPayment.js` | Supplier Ledgers | `supplierId`, `amount`, `paymentMethod`, `paymentDate`, `remarks` |
| `models/Leads.js` | Prospective Leads | `name`, `phone`, `interestedModel`, `followUpDate`, `status`, `notes` |
| `models/Showroom.js` | Showroom Branches | `name`, `location`, `code`, `contactPerson`, `phone` |
| `models/accounts.js` | Financial Accounts | `accountName`, `accountType`, `accountNumber`, `balance`, `bankName` |
| `models/Income.js` | Revenue Stream | `source`, `amount`, `date`, `showroom`, `account`, `note` |
| `models/Cost.js` | Operating Expenses | `expenseType`, `amount`, `date`, `showroom`, `account`, `description` |

---

## REST API Reference

All routes are mounted in `routers/routes.js`.

### Authentication & Users (`/api/user`)

Manages staff accounts, showroom permissions, and admin approval workflows.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/user/all` | Fetch all registered staff/users |
| `POST` | `/api/user` | Register a new user profile |
| `GET` | `/api/user` | Retrieve current/single user by query parameters |
| `PATCH` | `/api/user` | Update user status, role, showroom, or `isApproved` approval |

### Customer Management (`/api/customer`)

Handles customer accounts, vehicle sales contracts, and customer statuses.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/customer` | Register new customer & initialize credit or cash sale |
| `GET` | `/api/customer/all/:status` | Fetch customers filtered by status (`running`, `seized`, `paid`, `return`) |
| `GET` | `/api/customer/:cardNo` | Retrieve single customer details and ledger by Card Number |
| `PATCH` | `/api/customer/seized/:cardNo` | Mark customer account and vehicle as repossessed/seized |
| `PATCH` | `/api/customer/paid/:cardNo` | Mark customer account as fully paid |

### Installments & Collections (`/api/installment`)

Manages monthly installment payments, fines, and payment ledger history.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/installment` | Record a new installment payment entry |
| `GET` | `/api/installment/:cardNo` | Retrieve all installments for a specific customer card |
| `PATCH` | `/api/installment/:id` | Update installment payment details, fine, or waiver |
| `DELETE` | `/api/installment/:id` | Void or remove an incorrect installment entry |

### Stock & Inventory (`/api/stock`)

Tracks individual vehicles by unique Chassis Number and Engine Number across showrooms.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/stock` | Add vehicle units to showroom stock |
| `GET` | `/api/stock` | Retrieve all stock items with filtering (by showroom or status) |
| `GET` | `/api/stock/:chassisNo` | Query specific vehicle unit by chassis number |
| `PATCH` | `/api/stock/:id` | Update vehicle details, showroom transfer, or status |
| `DELETE` | `/api/stock/:id` | Remove a stock record |

### Products & Catalog (`/api/product`)

Master catalog of vehicle models and specifications.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/product` | Create a new vehicle model catalog entry |
| `GET` | `/api/product` | Fetch all product catalog items |
| `GET` | `/api/product/:id` | Get details of a single product model |
| `PATCH` | `/api/product/:id` | Update product model information or pricing |
| `DELETE` | `/api/product/:id` | Delete a product from catalog |

### Spare Parts Inventory (`/api/parts`)

Manages spare parts stock, purchases, and unit pricing.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/parts` | Add spare parts purchase / stock |
| `GET` | `/api/parts` | List all spare parts inventory records |
| `GET` | `/api/parts/:id` | Retrieve single spare part item |
| `PATCH` | `/api/parts/:id` | Update spare parts quantity or pricing |
| `DELETE` | `/api/parts/:id` | Remove spare part item |

### Suppliers & Supplier Payments (`/api/supplier`)

Manages vehicle & spare parts vendors, purchase invoices, and vendor payouts.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/supplier` | Create a new vendor/supplier profile |
| `GET` | `/api/supplier` | List all suppliers |
| `GET` | `/api/supplier/:id` | Get single supplier ledger |
| `POST` | `/api/supplier/payment` | Record payment made to a supplier |
| `GET` | `/api/supplier/payment/:supplierId` | Fetch payment transaction history for a supplier |

### Leads Pipeline (`/api/lead`)

Manages prospective buyers from inquiry to customer onboarding.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/lead` | Create a new customer lead |
| `GET` | `/api/lead` | Fetch all leads with status filters |
| `GET` | `/api/lead/:id` | Retrieve single lead details |
| `PATCH` | `/api/lead/:id` | Update follow-up status or customer conversion |
| `DELETE` | `/api/lead/:id` | Remove lead |

### Showrooms (`/api/showroom`)

Manages multi-branch showroom locations.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/showroom` | Create a new showroom branch |
| `GET` | `/api/showroom` | List all showroom branches |
| `PATCH` | `/api/showroom/:id` | Update branch information |
| `DELETE` | `/api/showroom/:id` | Remove a showroom branch |

### Accounts & Banking (`/api/account`)

Manages bank accounts, mobile financial services (bKash/Nagad), and cash registers.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/account` | Create a financial account |
| `GET` | `/api/account` | Retrieve all accounts and current balances |
| `PATCH` | `/api/account/:id` | Update account information |

### Income Records (`/api/income`)

Tracks miscellaneous revenue, down-payments, registration fee collections, and service income.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/income` | Log an income entry |
| `GET` | `/api/income` | Fetch income records filtered by date range or showroom |
| `DELETE` | `/api/income/:id` | Remove an income entry |

### Cost & Expense Records (`/api/cost`)

Tracks showroom operating expenses, salaries, utilities, and showroom overhead.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/cost` | Create a new expense record |
| `GET` | `/api/cost` | Fetch expense logs with date and showroom filters |
| `DELETE` | `/api/cost/:id` | Delete an expense entry |

### Document Management (`/api/document`)

Handles customer identification documents, registration papers, and file uploads.

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/document` | Upload or record a customer document |
| `GET` | `/api/document/:cardNo` | Retrieve documents associated with a customer card |

---

## NPM Scripts

Defined in `server/package.json`:

```bash
# Start server in production mode
npm start

# Start server in development mode with auto-reload (nodemon)
npm run dev

# Run tests
npm test
```

---

## Local Development Setup

1. **Navigate to the server directory**:
   ```bash
   cd server
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure Environment**:
   Ensure `.env` exists in the `server` folder with valid MongoDB connection strings.

4. **Start MongoDB**:
   Make sure MongoDB is running locally at `mongodb://localhost:27017` or use an active MongoDB Atlas cluster URI.

5. **Start Development Server**:
   ```bash
   npm run dev
   ```

   You will see:
   ```
   Connecting to Database .....
   Connected to Database.
   Server Started at http://localhost:3300.
   ```

---

## Deployment

### Vercel Serverless Deployment
The repository includes `server/vercel.json` configured for `@vercel/node`:

```json
{
  "version": 2,
  "name": "rubelauto",
  "builds": [
    {
      "src": "./index.js",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/(.*)",
      "dest": "/"
    }
  ]
}
```

Add your environment variables (`DATABASE_PROD`, `DATABASE_PRODUCTION_USERNAME`, `DATABASE_PRODUCTION_PASSWORD`, `DB_NAME`, `CLIENT`, etc.) in the Vercel Dashboard under **Project Settings > Environment Variables**.

### VPS Deployment with PM2
For dedicated Linux/Ubuntu VPS deployment:

```bash
# Install PM2 globally
npm install -g pm2

# Navigate to server folder
cd /var/www/rubelauto-mern/server

# Install production dependencies
npm install --omit=dev

# Start application process
pm2 start index.js --name "rubelauto-api"

# Configure PM2 startup hook
pm2 startup
pm2 save
```
