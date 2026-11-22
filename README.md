# Rubel Auto - Dealership & Showroom Management System (MERN)

[![Node.js](https://img.shields.io/badge/Node.js-v18+-green.svg?logo=node.js)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-4.18+-lightgrey.svg?logo=express)](https://expressjs.com/)
[![React](https://img.shields.io/badge/React-18.3+-blue.svg?logo=react)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-5.4+-purple.svg?logo=vite)](https://vitejs.dev/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-brightgreen.svg?logo=mongodb)](https://www.mongodb.com/)
[![Redux Toolkit](https://img.shields.io/badge/Redux%20Toolkit-RTK%20Query-purple.svg?logo=redux)](https://redux-toolkit.js.org/)
[![Firebase](https://img.shields.io/badge/Firebase-Auth-orange.svg?logo=firebase)](https://firebase.google.com/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4+-38bdf8.svg?logo=tailwindcss)](https://tailwindcss.com/)
[![PrimeReact](https://img.shields.io/badge/PrimeReact-10.9+-06b6d4.svg?logo=primereact)](https://primereact.org/)

**Rubel Auto** is an enterprise-grade full-stack MERN automobile dealership and multi-showroom management software. Specially tailored for authorized motorcycle dealers, distributors, and spare parts centers (such as authorized dealers of Runner Automobiles PLC), it provides seamless management for inventory, sales, installments, customers, suppliers, multi-branch accounts, documents, and staff permissions.

---

## Table of Contents

- [Key Features](#key-features)
- [System Architecture](#system-architecture)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
- [Running the Application](#running-the-application)
- [Authentication & Access Control](#authentication--access-control)
- [API Architecture](#api-architecture)
- [Scripts Reference](#scripts-reference)
- [License](#license)

---

## Key Features

### 1. Multi-Showroom Dashboard & Live Metrics
- Real-time sales, inventory, and cash-flow KPIs.
- Segmented views for **Motorcycle Showrooms** and **Spare Parts Departments**.
- Dynamic calculation of active running customer dues, installment claims (Dawa), and vehicle stock counts.

### 2. Vehicle Sales & Flexible Installments
- **Cash & Credit Sales**: Instant billing and ledger updates.
- **Installment Management**: Automated monthly installment generation, installment tracking cards, payment collections, and receipt records.
- **Contract Tracking**: Real-time tracking of active running contracts and seized/repossessed vehicle management.
- **Customer Returns**: Streamlined return processing with ledger balance updates.

### 3. Spare Parts POS & Parts Memo
- High-performance Point of Sale (POS) Cash Memo system for motorcycle spare parts.
- Multi-item calculations, customer billing, and live stock adjustments.
- Instant export to **PDF**, **Excel (XLSX)**, and **CSV** plus print-optimized layouts.

### 4. Inventory, Purchasing & Supplier Ledger
- Complete vehicle models, chassis, engine numbers, and color variants tracking.
- Spare parts catalog with categories and showroom branch allocations.
- Supplier purchase logs, dues records, and installment payment tracking.

### 5. Multi-Branch Accounts & Financial Control
- Multi-showroom income and expense tracking categorized by heads.
- Inter-account and inter-showroom fund transfer workflows.
- Financial reconciliation and balance reporting.

### 6. Staff & Permission Governance
- Role-based access control (`admin`, `staff`, `user`).
- **Direct 1-Click Inline Approval & Unapproval**: Admins can approve pending users or revoke access directly from the staff table without navigating away.
- Unapproved user protection: Pending users are automatically gated and redirected to the activation status page.
- Staff ID card view with printable design.

### 7. Modern UI & Dark Mode System
- Full **Dark Mode** support with zero-flicker pre-hydration and seamless header toggle.
- Clean Tailwind CSS & PrimeReact layout with responsive sidebar and table pagination.
- Interactive error page with stack trace viewer and quick recovery actions.

---

## System Architecture

```
┌────────────────────────────────────────────────────────┐
│                   Client (React + Vite)                │
│  - Tailwind CSS 3.4 & PrimeReact 10                    │
│  - Redux Toolkit + RTK Query (State & Cache Management)│
│  - Redux Persist (Session & Offline Hydration)         │
│  - Firebase Authentication (Google Single Sign-On)     │
│  - Dark Mode Provider (with LocalStorage persistence)  │
└──────────────┬────────────────────────▲────────────────┘
               │ HTTP / REST            │
               ▼                        │ JSON Responses
┌───────────────────────────────────────┴────────────────┐
│                   Server (Node + Express)              │
│  - Helmet (CSP & Security Headers)                     │
│  - Morgan HTTP Request Logger                          │
│  - Express RESTful API Endpoints                       │
│  - Centralized Error Handling & Validation             │
└──────────────┬────────────────────────▲────────────────┘
               │ Mongoose ODM           │
               ▼                        │ Data Documents
┌───────────────────────────────────────┴────────────────┐
│                   MongoDB Database                     │
│  - Users, Customers, Installments, Leads               │
│  - Products, Stocks, Parts, Purchases                  │
│  - Accounts, Incomes, Costs, Showrooms, Documents      │
└────────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Frontend (Client)
- **Framework**: [React 18](https://react.dev/) + [Vite 5](https://vitejs.dev/)
- **Styling**: [Tailwind CSS 3.4](https://tailwindcss.com/) + [PrimeReact 10](https://primereact.org/) + [PrimeIcons](https://primereact.org/icons/)
- **State Management**: [Redux Toolkit](https://redux-toolkit.js.org/) & [RTK Query](https://redux-toolkit.js.org/rtk-query/overview)
- **Authentication**: [Firebase Authentication](https://firebase.google.com/) (Google OAuth Provider)
- **Forms & Validation**: [React Hook Form](https://react-hook-form.com/)
- **Document Exporting**: [jspdf](https://github.com/parallax/jsPDF), [jspdf-autotable](https://github.com/simonbengtsson/jsPDF-AutoTable), [xlsx](https://sheetjs.com/), [file-saver](https://github.com/eligrey/FileSaver.js/)
- **Date Utilities**: [Moment.js](https://momentjs.com/), [React Datepicker](https://reactdatepicker.com/)

### Backend (Server)
- **Runtime**: [Node.js](https://nodejs.org/) (v18+)
- **Framework**: [Express.js 4](https://expressjs.com/)
- **Database**: [MongoDB](https://www.mongodb.com/) via [Mongoose 6](https://mongoosejs.com/)
- **Security & Logging**: [Helmet](https://helmetjs.github.io/), [CORS](https://github.com/expressjs/cors), [Morgan](https://github.com/expressjs/morgan)
- **Environment**: [dotenv](https://github.com/motdotla/dotenv)

---

## Project Structure

```
rubelauto-mern/
├── package.json              # Root project manager (orchestrates dev, client, server)
├── .gitignore                # Root Git ignore rules
├── README.md                 # Project documentation
│
├── client/                   # Frontend React + Vite application
│   ├── index.html            # Entry HTML with dark-mode pre-loader
│   ├── package.json          # Frontend dependencies & scripts
│   ├── vite.config.js        # Vite build & plugin configuration
│   ├── tailwind.config.js    # Tailwind configuration (darkMode: 'class')
│   ├── src/
│   │   ├── components/       # Reusable UI, TableHeader, TablePagination, ExportButtons, Loading, ErrorPage
│   │   ├── hooks/            # Custom reusable hooks (BloodGroup, Designation, etc.)
│   │   ├── layout/           # Root layout, Header, MySidebar, Footer, Auth, Permission
│   │   ├── pages/            # Feature modules (Dashboard, Customer, Staff, Lead, Product, Purchase, Accounts, etc.)
│   │   ├── provider/         # AuthProvider, ThemeProvider, PrivateRoute, Firebase config
│   │   ├── redux/            # Store configuration, userSlice, RTK Query API slices
│   │   └── routes/           # React Router DOM configuration
│
└── server/                   # Backend Express.js REST API
    ├── index.js              # Server entry point
    ├── package.json          # Backend dependencies & scripts
    ├── vercel.json           # Serverless deployment configuration
    ├── config/               # Database connection (Mongoose)
    ├── controllers/          # Business logic handlers
    ├── middlewares/          # Express middlewares, Morgan logging & error handlers
    ├── models/               # Mongoose schemas & data models
    └── routers/              # Modular Express routing definitions
```

---

## Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm** or **yarn**
- **MongoDB**: A running local instance or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) connection URI
- **Firebase Project**: A Firebase web application with Google Sign-In enabled

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com/wapborhan/rubelauto-server.git
   cd rubelauto-mern
   ```

2. **Install Root dependencies:**
   ```bash
   npm install
   ```

3. **Install Client dependencies:**
   ```bash
   npm install --prefix client
   ```

4. **Install Server dependencies:**
   ```bash
   npm install --prefix server
   ```

---

### Environment Variables

#### 1. Server Configuration (`server/.env`)
Create a `.env` file inside the `server/` directory:

```env
PORT=3300
DATABASE_URL=mongodb+srv://<username>:<password>@cluster0.mongodb.net/rubelauto?retryWrites=true&w=majority
CLIENT=http://localhost:3000
SECRET_KEY=your_jwt_or_app_secret
```

#### 2. Client Configuration (`client/.env.local`)
Create a `.env.local` file inside the `client/` directory:

```env
VITE_BASE_URL=http://localhost:3300
VITE_apiKey=your_firebase_api_key
VITE_authDomain=your_project.firebaseapp.com
VITE_projectId=your_project_id
VITE_storageBucket=your_project.appspot.com
VITE_messagingSenderId=your_sender_id
VITE_appId=your_app_id
```

---

## Running the Application

From the root directory, you can control both client and server:

### Development Mode (Both Frontend + Backend)
```bash
npm run dev
```
- Frontend starts at: `http://localhost:3000` (or Vite host port)
- Backend API starts at: `http://localhost:3300`

### Run Backend Server Only
```bash
npm run server
```
Runs `nodemon index.js` inside the `server/` directory with live reloading.

### Run Frontend Client Only
```bash
npm run client
```
Runs Vite dev server inside the `client/` directory.

### Production Build
```bash
npm run build
```
Builds the client into `client/dist/` for production deployment.

---

## Authentication & Access Control

- **Google Provider Single Sign-On**: Streamlined, secure authentication eliminating password vulnerabilities.
- **Duplicate Account Protection**: Case-insensitive email indexing in MongoDB prevents accidental duplicate accounts during Google sign-in.
- **Account Activation Gate**:
  - Newly registered users default to `userType: "user"`.
  - Unapproved accounts are blocked by `PrivateRoute` and redirected to `/permission`.
  - System Admins can activate users directly from the **Staff Directory** (`/staff`) by clicking **"অনুমোদন করুন (Approve)"** and specifying a showroom & designation.
  - If necessary, an approved staff can be deactivated with **"অনুমোদন বাতিল (Unapprove)"** with confirmation dialog safeguards.
- **Auto-Logout Security**: User sessions automatically terminate after 1 hour of active session time for terminal security.

---

## API Architecture

| Module | Route Prefix | Primary Operations |
|---|---|---|
| **Users / Staff** | `/api/v1/user`, `/api/v1/users` | Profile retrieval, user registration, role update, staff listing |
| **Customers** | `/api/v1/customer`, `/api/v1/customers` | Customer registration, running accounts, seized accounts |
| **Installments** | `/api/v1/installment`, `/api/v1/installments` | Installment generation, collection log, dues reconciliation |
| **Products & Stock** | `/api/v1/product`, `/api/v1/stock` | Vehicles, spare parts, stock allocation by showroom |
| **Parts Memo (POS)** | `/api/v1/parts` | Point-of-sale memo generation, parts inventory adjustments |
| **Purchases** | `/api/v1/purchase` | Vehicle & parts purchase orders, supplier stock receipts |
| **Suppliers** | `/api/v1/supplier`, `/api/v1/supplier-payment` | Supplier directories, payable ledgers, installment payments |
| **Accounts** | `/api/v1/account`, `/api/v1/accounts` | Banking/cash ledgers, balance tracking |
| **Income & Cost** | `/api/v1/income`, `/api/v1/cost` | Revenue recording, expense logging, branch-level reporting |
| **Showrooms** | `/api/v1/showroom` | Branch showroom directory & assignments |
| **Documents** | `/api/v1/document` | Customer identity, registration, and vehicle file archives |

---

## Scripts Reference

| Directory | Command | Description |
|---|---|---|
| **Root** | `npm run dev` | Runs both client and server concurrently |
| **Root** | `npm run server` | Runs backend server with nodemon (`npm run dev --prefix server`) |
| **Root** | `npm run client` | Runs frontend client with vite (`npm run dev --prefix client`) |
| **Root** | `npm run build` | Compiles frontend client for production (`client/dist`) |
| **Client** | `npm run dev` | Starts Vite dev server with host flag |
| **Client** | `npm run build` | Runs `vite build` |
| **Client** | `npm run preview` | Previews production build locally |
| **Server** | `npm run dev` | Starts Express server with nodemon |
| **Server** | `npm start` | Runs Express server with standard Node runtime |

---

## License

This project is licensed under the [MIT License](LICENSE).

Developed with ❤️ by **Md. Borhan Uddin** ([wapborhan.com](https://www.wapborhan.com)).
