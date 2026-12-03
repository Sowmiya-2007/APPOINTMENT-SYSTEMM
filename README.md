# AuraCare Studio – Full-Stack Appointment Booking System

A modern, production-grade Appointment Booking System built from scratch using **React.js**, **Vite**, **Node.js**, **Express.js**, and **PostgreSQL**.

The application provides an end-to-end appointment scheduling workflow for professional service providers (such as wellness studios, salons, aesthetic clinics, tutors, or repair specialists), featuring real-time slot availability, instant booking reference generation, PostgreSQL transaction-level concurrency locking to prevent double-bookings, self-service cancellation, and an administrative management dashboard.

---

## 1. Key Features

### Client Portal
- **Separate Admin & Customer Portals (RBAC)**:
  - **Admin Login Portal** (`/admin/login`) & **Admin Dashboard** (`/admin/dashboard`): Dedicated administrator login (`POST /api/auth/admin/login`) that blocks `CUSTOMER` accounts (`403`). Provides overview KPIs, all appointments management, registered customers directory, services CRUD, providers management, and weekly availability schedules.
  - **Customer Login Portal** (`/customer/login`, `/register`, `/forgot-password`) & **Customer Dashboard** (`/customer/dashboard`, `/customer/profile`): Dedicated customer login (`POST /api/auth/customer/login`) that blocks `ADMIN` accounts (`403`). Customers can browse services, book appointments, view strictly their own booking history, cancel eligible appointments, and update their profile.
  - **Server-Side Security**: Bcrypt password hashing, JWT `jti` token revocation on logout (`revoked_tokens` table), and strict `authenticateUser`, `authorizeAdmin`, and `authorizeCustomer` middleware.
- **Interactive Home Page**: Hero showcase, dynamic service highlights, "How It Works" workflow guide, and FAQ accordion.
- **Service Catalog**: Dynamic listing loaded from PostgreSQL with search, category filtering, session duration badges, and transparent pricing.
- **Guided Booking Wizard**:
  - **Step 1 – Service Selection**: Select from available treatments with live duration & price summary.
  - **Step 2 – Specialist Selection**: View provider profiles, specializations, ratings, and avatars.
  - **Step 3 – Date & Time Selection**: Real-time calendar. Past dates and past times are strictly disabled. Live slot generation respects practitioner shift hours and automatically blocks occupied slots.
  - **Step 4 – Customer Information**: Contact details validation (name, email, phone format) with live booking summary.
  - **Confirmation View**: Celebratory completion screen with prominent **Booking Reference ID** (e.g. `APT-202611-9A3F`), copy action, detailed breakdown, and direct link to customer portal.
- **My Bookings & Cancellation**:
  - Customer appointment lookup by email or booking reference.
  - Status indicators (`Confirmed`, `Completed`, `Cancelled`).
  - Active cancellation modal with confirmation prompt. Cancelling immediately updates PostgreSQL and releases the slot for other clients.

### Admin Dashboard
- **KPI Metrics**: Total bookings, confirmed active reservations, cancelled slots, active service count, and upcoming appointments.
- **Bookings Management**: Real-time data table, status filtering (`confirmed`, `completed`, `cancelled`), customer lookup, and status updates.
- **Services Management**: Add, edit, and delete/deactivate services with instant catalog sync.
- **Providers Management**: Register specialists, edit contact details, assign specializations and ratings.
- **Weekly Availability Schedules**: Granular shift management per specialist for all 7 days of the week (Sunday through Saturday).

### Core Business Rules Enforced in Backend
1. **Database-Level Transaction Locking**: Uses PostgreSQL `withTransaction` isolation and advisory row locking (`pg_advisory_xact_lock`) to serialize concurrent booking attempts and guarantee zero race conditions or double-bookings.
2. **Overlap Formula**: Mathematical interval overlap check `(new_start < existing_end AND new_end > existing_start)` for the same provider, date, and `status = 'confirmed'`.
3. **Automatic End-Time Calculation**: `end_time = start_time + service.duration`.
4. **Immediate Slot Release**: Cancelled bookings are excluded from active availability calculations, making slots available instantly.
5. **Past Date & Past Time Prevention**: Strict validation on both backend and frontend.

---

## 2. Technology Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 18, Vite 6, JavaScript (ES6+), React Router DOM v6, Axios, Lucide React, Tailwind CSS |
| **Backend** | Node.js (v24), Express.js v4, RESTful APIs, `bcryptjs`, `jsonwebtoken`, Helmet, CORS, Express-Validator |
| **Database** | PostgreSQL 14 / 18, `pg` (node-postgres connection pool with ACID transactions) |
| **Testing** | Jest, Supertest (8 automated business-rule tests) |
| **API Testing** | Postman Collection JSON (`postman/Appointment_Booking_System.postman_collection.json`) |
| **Version Control** | Git & GitHub |

---

## 3. Project Structure

```
appointment-booking-system/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js                 # PostgreSQL Pool, queries & transaction helpers
│   │   ├── controllers/
│   │   │   ├── servicesController.js
│   │   │   ├── providersController.js
│   │   │   ├── availabilityController.js
│   │   │   ├── bookingsController.js
│   │   │   └── dashboardController.js
│   │   ├── models/
│   │   │   ├── serviceModel.js
│   │   │   ├── providerModel.js
│   │   │   ├── availabilityModel.js
│   │   │   └── bookingModel.js       # Transactional booking & conflict logic
│   │   ├── middleware/
│   │   │   ├── validation.js         # Express-validator schemas
│   │   │   ├── errorHandler.js       # Centralized JSON error handler
│   │   │   └── auth.js               # Admin authentication key check
│   │   ├── services/
│   │   │   └── slotService.js        # Dynamic slot calculation & overlap engine
│   │   ├── utils/
│   │   │   ├── dateUtils.js          # Time math, past-date checks, day-of-week
│   │   │   └── referenceGenerator.js # APT-YYYYMM-XXXX reference generator
│   │   ├── app.js                    # Express app configuration & middleware
│   │   └── server.js                 # HTTP listener & database connection check
│   ├── tests/
│   │   └── booking.test.js           # 8 automated Jest + Supertest suites
│   ├── package.json
│   └── .env
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Navbar.jsx            # Responsive header & active navigation
│   │   │   ├── Footer.jsx            # Detailed footer & fictional contact info
│   │   │   ├── Modal.jsx             # Accessible modal dialog
│   │   │   └── EmptyState.jsx        # Polished empty state feedback
│   │   ├── pages/
│   │   │   ├── HomePage.jsx          # Hero, featured services, How It Works
│   │   │   ├── ServicesPage.jsx      # Filterable & searchable service menu
│   │   │   ├── BookingPage.jsx       # 4-step wizard with real-time slot selection
│   │   │   ├── MyBookingsPage.jsx    # Appointment list, lookup, & cancellation
│   │   │   └── AdminDashboardPage.jsx# Stats KPI, bookings, services, providers
│   │   ├── services/
│   │   │   └── api.js                # Axios client with centralized error handling
│   │   ├── App.jsx                   # React Router routing setup
│   │   ├── main.jsx                  # Entry point
│   │   └── index.css                 # Tailwind directives & typography
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── database/
│   ├── migrations/
│   │   └── 001_init.sql              # PostgreSQL DDL schema & indexes
│   ├── seed/
│   │   └── 001_seed.sql              # Initial services, providers, schedules, bookings
│   ├── setup-db.js                   # Automated database initializer
│   └── db-runner.js                  # Local PostgreSQL process manager
├── postman/
│   └── Appointment_Booking_System.postman_collection.json # Exported Postman collection
├── .env.example
├── .gitignore
├── package.json                      # Workspace runner scripts
└── README.md
```

---

## 4. Database Schema Design

The system runs on **PostgreSQL** with 4 related tables, foreign key constraints, and performance indexes:

1. **`services`**
   - `id` SERIAL PRIMARY KEY
   - `name` VARCHAR(150) NOT NULL
   - `description` TEXT
   - `duration` INT NOT NULL (duration in minutes, e.g. 30, 45, 60)
   - `price` NUMERIC(10, 2) NOT NULL
   - `category` VARCHAR(100) DEFAULT 'General'
   - `image_url` TEXT
   - `is_active` BOOLEAN DEFAULT TRUE
   - `created_at` / `updated_at` TIMESTAMP

2. **`providers`**
   - `id` SERIAL PRIMARY KEY
   - `name` VARCHAR(150) NOT NULL
   - `specialization` VARCHAR(150)
   - `email` VARCHAR(150) UNIQUE NOT NULL
   - `phone` VARCHAR(50)
   - `avatar_url` TEXT
   - `rating` NUMERIC(3, 2) DEFAULT 4.90
   - `is_active` BOOLEAN DEFAULT TRUE
   - `created_at` / `updated_at` TIMESTAMP

3. **`availability`**
   - `id` SERIAL PRIMARY KEY
   - `provider_id` INT REFERENCES `providers(id)` ON DELETE CASCADE
   - `day_of_week` INT NOT NULL CHECK (0..6) (0=Sunday, 1=Monday, ... 6=Saturday)
   - `start_time` TIME NOT NULL
   - `end_time` TIME NOT NULL
   - `is_available` BOOLEAN DEFAULT TRUE
   - `CONSTRAINT uq_provider_day UNIQUE (provider_id, day_of_week)`

4. **`bookings`**
   - `id` SERIAL PRIMARY KEY
   - `booking_reference` VARCHAR(50) UNIQUE NOT NULL
   - `customer_name` VARCHAR(150) NOT NULL
   - `customer_email` VARCHAR(150) NOT NULL
   - `customer_phone` VARCHAR(50) NOT NULL
   - `service_id` INT REFERENCES `services(id)`
   - `provider_id` INT REFERENCES `providers(id)`
   - `appointment_date` DATE NOT NULL
   - `start_time` TIME NOT NULL
   - `end_time` TIME NOT NULL
   - `status` VARCHAR(20) DEFAULT 'confirmed' CHECK (`confirmed`, `cancelled`, `completed`)
   - `notes` TEXT
   - `created_at` / `updated_at` TIMESTAMP

---

## 5. Prerequisites

- **Node.js**: v18.0.0 or higher (v24 tested)
- **npm**: v9.0.0 or higher
- **PostgreSQL**: v14.0 or higher (installed locally or via service)

---

## 6. Installation & Quick Start

### Step 1: Clone or Open Workspace
```bash
cd "c:\Users\sowmi\Downloads\New folder (9)"
```

### Step 2: Install Dependencies
```bash
# Install backend dependencies
cd backend && npm install

# Install frontend dependencies
cd ../frontend && npm install
```

### Step 3: Database Setup & Migration
The project includes an automated database initialization script that creates the PostgreSQL database `appointment_booking_db`, runs table migrations, and seeds sample data:
```bash
cd backend
npm run db:init
```

*(Optional) Start or stop the local PostgreSQL process:*
```bash
# Start database
npm run db:start

# Stop database
npm run db:stop
```

### Step 4: Environment Configuration
Check `backend/.env` (or copy from `.env.example`):
```ini
PORT=5000
NODE_ENV=development
DB_HOST=127.0.0.1
DB_PORT=5433
DB_USER=postgres
DB_PASSWORD=
DB_NAME=appointment_booking_db
CORS_ORIGIN=http://localhost:5173
JWT_SECRET=replace_with_a_strong_random_jwt_secret_key
JWT_EXPIRES_IN=7d
ADMIN_API_KEY=replace_with_admin_api_key
SEED_ADMIN_EMAIL=admin@auracare.demo
SEED_ADMIN_PASSWORD=replace_with_admin_password
SEED_CUSTOMER_EMAIL=alex.morgan@example.com
SEED_CUSTOMER_PASSWORD=replace_with_customer_password
```

> **Development-Only Demo Credentials** *(Do not use in production)*:
> Running `npm run db:init` creates the following bcrypt-hashed accounts in PostgreSQL if they do not already exist (configured via `backend/.env`):
> - **Admin Account**: `admin@appointment.com` / `Admin@123` (Login at [http://localhost:5173/admin/login](http://localhost:5173/admin/login))
> - **Customer Account**: `customer@appointment.com` / `Customer@123` (Login at [http://localhost:5173/customer/login](http://localhost:5173/customer/login))
>
> **Creating Your Own Customer Account**:
> Open `http://localhost:5173/register` (or click **Customer Login** -> **Create Account**) and submit Name, Email, Password, and Confirm Password. New sign-ups are automatically assigned the `CUSTOMER` role.
>
> **Creating an Additional Admin Account Securely**:
> Public registration cannot assign `ADMIN` role. Create additional admins using either:
> 1. **Admin Dashboard UI**: Log in as an Admin -> open **Customers** tab -> click **Create Admin Account** (`POST /api/admin/admins`).
> 2. **CLI Script**:
>    ```bash
>    npm run admin:create -- "Admin Name" "newadmin@appointment.com" "StrongPass@123"
>    ```

### Step 5: Start Backend and Frontend

**Start Backend Server:**
```bash
cd backend
npm run dev
# Server runs on http://localhost:5000
# Health check: http://localhost:5000/api/health
```

**Start Frontend Application:**
```bash
cd frontend
npm run dev
# Vite dev server runs on http://localhost:5173
```

Now open **`http://localhost:5173`** in your browser.

---

## 7. REST API Documentation

### Authentication
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Register a new `CUSTOMER` account (returns JWT) |
| `POST` | `/api/auth/customer/login` | Customer-only login (`403` if `ADMIN`) |
| `POST` | `/api/auth/admin/login` | Admin-only login (`403` if `CUSTOMER`) |
| `POST` | `/api/auth/logout` | Invalidate current JWT (`jti` stored in `revoked_tokens`) |
| `GET` | `/api/auth/me` | Get authenticated user profile (Bearer token required) |
| `POST` | `/api/auth/forgot-password` | Request password reset token |
| `POST` | `/api/auth/reset-password` | Reset password using valid reset token |

### Admin Portal (`/api/admin/*` — `ADMIN` Role Required)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/dashboard` | KPI stats including `total_customers` & upcoming bookings |
| `GET` | `/api/admin/customers` | List all registered customers with booking counts |
| `GET` | `/api/admin/appointments` | List all appointments across all customers |
| `PATCH` | `/api/admin/appointments/:id/status` | Update appointment status |
| `PATCH` | `/api/admin/appointments/:id/cancel` | Cancel any appointment |
| `POST/PUT/DELETE` | `/api/admin/services` | Manage services catalog |
| `GET/POST/PUT/DELETE` | `/api/admin/providers` | Manage providers and weekly availability |

### Customer Portal (`/api/customer/*` — `CUSTOMER` Role Required)
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/customer/profile` | View authenticated customer profile |
| `PUT` | `/api/customer/profile` | Update customer name & phone (role immutable) |
| `GET` | `/api/customer/appointments` | List strictly the logged-in customer's appointments |
| `POST` | `/api/customer/appointments` | Create an appointment linked to the customer |
| `PATCH` | `/api/customer/appointments/:id/cancel` | Cancel customer's own eligible appointment |

### Services
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/services` | List all services (query `?active_only=true`) |
| `GET` | `/api/services/:id` | Get service by ID |
| `POST` | `/api/services` | Add new service (Admin) |
| `PUT` | `/api/services/:id` | Update service (Admin) |
| `DELETE` | `/api/services/:id` | Delete/deactivate service (Admin) |

### Providers
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/providers` | List all providers |
| `GET` | `/api/providers/:id` | Get provider by ID |
| `POST` | `/api/providers` | Register provider (Admin) |
| `PUT` | `/api/providers/:id` | Update provider (Admin) |
| `DELETE` | `/api/providers/:id` | Deactivate provider (Admin) |
| `GET` | `/api/providers/:id/availability` | Get provider's weekly schedule |
| `PUT` | `/api/providers/:id/availability` | Update provider's weekly schedule |

### Availability
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/availability?service_id=1&provider_id=1&date=YYYY-MM-DD` | Returns available time slots computed using service duration and provider schedule, excluding past times and conflicting bookings |

### Bookings
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/bookings` | Create new appointment (ACID locked, checks conflicts) |
| `GET` | `/api/bookings` | List bookings (filters: `customer_email`, `booking_reference`, `status`, `date`) |
| `GET` | `/api/bookings/:id` | Get booking details by ID |
| `GET` | `/api/bookings/reference/:reference`| Get booking by reference ID |
| `PATCH` | `/api/bookings/:id/cancel` | Cancel booking & release time slot |
| `PATCH` | `/api/bookings/:id/status` | Update booking status (`completed`, `confirmed`, `cancelled`) |

### Dashboard
| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/dashboard/stats` | KPI metrics (totals, confirmed, cancelled, upcoming) |

---

## 8. Automated Testing

The backend includes Jest test suites (`backend/tests/booking.test.js` and `backend/tests/auth_and_cleanup.test.js`) testing all critical business rules, authentication, and RBAC against PostgreSQL:

```bash
cd backend
npm test
```

### Verified Test Scenarios:
1. **Scenario 1**: Successfully create an appointment with valid details.
2. **Scenario 2**: Prevent booking an already occupied time slot (Double Booking Conflict - returns HTTP 409).
3. **Scenario 3**: Prevent booking for past dates (returns HTTP 400).
4. **Scenario 4**: Prevent overlapping appointments across variable treatment durations (returns HTTP 409).
5. **Scenario 5**: Successfully cancel an active appointment.
6. **Scenario 6**: Verify cancelled slot becomes instantly available for re-booking.
7. **Scenario 7**: Verify that bookings persist directly in PostgreSQL.
8. **Scenario 8**: Validation error handling for missing and malformed customer inputs.

---

## 9. Postman Collection

Import `postman/Appointment_Booking_System.postman_collection.json` into Postman.
- **Environment variables**: `baseUrl = http://localhost:5000/api`, `adminKey = admin_secret_key_2026`.
- Includes preconfigured requests for all Services, Providers, Availability, Bookings, Conflict Tests, and Dashboard APIs.

---

## 10. Assumptions & Limitations

- **Fictional Data**: Contact information, providers, and pricing are fictional for demonstration purposes.
- **Payment Gateway**: As specified in the project requirements, payment processing is simulated (status is confirmed upon booking without an external payment gateway).
- **Timezone**: Dates and times are computed relative to local studio operational hours.
- **Email Notifications**: Notification feedback is rendered in the UI with copyable reference IDs.

---

## 11. Demonstration Walkthrough

1. **Explore Catalog**: Visit `/services` to browse treatments, durations, and pricing.
2. **Book Appointment**: Click "Book Now" on any service or navigate to `/book`.
3. **Pick Specialist & Date**: Choose a provider and select a future date (e.g. next Wednesday).
4. **Select Live Slot**: Pick an available time slot (e.g. `10:00 AM`).
5. **Confirm**: Submit your contact details. Observe the celebratory confirmation screen with your generated `APT-YYYYMM-XXXX` booking reference ID.
6. **Double-Booking Prevention**: Attempt to book the exact same provider, date, and slot in another tab—the backend strictly prevents it with a 409 Conflict message.
7. **Cancel & Release**: Open `/my-bookings`, find your appointment, and click "Cancel Appointment". Now return to `/book` for that same slot—it is immediately available again!
8. **Admin Portal**: Open `/admin` to inspect real-time statistics, view all bookings, add new services, or update specialist working schedules.
