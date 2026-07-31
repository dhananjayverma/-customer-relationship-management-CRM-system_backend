# 🚀 CRM Backend REST API

![Node.js](https://img.shields.io/badge/Node.js-43853D?style=for-the-badge&logo=node.js&logoColor=white) ![Express.js](https://img.shields.io/badge/Express.js-404D59?style=for-the-badge) ![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white) ![JWT](https://img.shields.io/badge/JWT-black?style=for-the-badge&logo=JSON%20web%20tokens)

A robust, production-ready REST API for a **Customer Relationship Management (CRM) System**. 

This system acts as a backend for managing leads and counselors. It allows prospective clients to submit their details (enquiries) publicly, and enables authorized company counselors to view these public enquiries and claim them privately.

---

## 📑 Table of Contents
1. [Core Features & Business Logic](#-core-features--business-logic)
2. [Tech Stack](#-tech-stack)
3. [Project Structure](#-project-structure)
4. [Installation & Setup](#-installation--setup)
5. [API Documentation](#-api-documentation)
   - [Authentication](#1-authentication)
   - [Enquiries (Leads)](#2-enquiries-leads)
6. [Design Decisions](#-design-decisions)

---

## 🎯 Core Features & Business Logic

This API was built exactly according to the provided assignment logic:

1. **Employee Management**: Every counselor/employee registers and logs in using their email ID and a secure password.
2. **Public Enquiry Form**: A public endpoint (accessible without login) allows prospective students/clients to submit their Name, Email, Phone, and Course Interest. 
3. **Public Leads Dashboard**: Counselors can log in and view a pool of all submitted enquiries. These are referred to as "Public Enquiries".
4. **Lead Claiming System**: A counselor can **"Claim"** a public enquiry. 
   - Once claimed, the enquiry is permanently assigned to that specific counselor.
   - It becomes a **"Private Enquiry"** and immediately disappears from the Public Leads Dashboard.
   - The counselor can view a dedicated list of leads that they have successfully claimed.

### 🔄 System Workflow Diagram

```mermaid
sequenceDiagram
    actor Prospect as Prospective Client
    actor Counselor1 as Counselor A
    actor Counselor2 as Counselor B
    participant API as CRM Backend (API)
    participant DB as MongoDB

    Prospect->>API: Submits Public Enquiry Form (No Auth)
    API->>DB: Saves as Unclaimed Lead (isClaimed: false)
    API-->>Prospect: Returns Success Message

    Counselor1->>API: GET /api/enquiries/public
    API->>DB: Fetch isClaimed: false
    DB-->>API: List of Public Leads
    API-->>Counselor1: Shows New Lead

    Counselor2->>API: GET /api/enquiries/public
    API-->>Counselor2: Shows New Lead

    Counselor1->>API: PATCH /api/enquiries/:id/claim
    API->>DB: Updates Lead (isClaimed: true, claimedBy: Counselor A)
    API-->>Counselor1: Lead Successfully Claimed!

    Counselor2->>API: GET /api/enquiries/public
    API->>DB: Fetch isClaimed: false
    DB-->>API: Lead no longer in list
    API-->>Counselor2: Empty List (Lead is now private)
    
    Counselor1->>API: GET /api/enquiries/my
    API->>DB: Fetch claimedBy: Counselor A
    DB-->>API: Private Lead Details
    API-->>Counselor1: Counselor A's Private Dashboard
```

---

## 🛠 Tech Stack

| Component     | Technology            | Purpose                                        |
|---------------|-----------------------|------------------------------------------------|
| **Runtime**   | Node.js               | Fast, asynchronous JavaScript runtime environment |
| **Framework** | Express.js            | Lightweight routing and middleware framework     |
| **Database**  | MongoDB (Mongoose)    | NoSQL database for flexible data modeling        |
| **Security**  | JSON Web Tokens (JWT) | Stateless authentication & authorization guard   |
| **Validation**| express-validator     | Request body sanitization and validation         |
| **Hashing**   | bcryptjs              | Secure password hashing (Salt Rounds: 12)        |

---

## 📂 Project Structure

A clean, modular MVC-inspired architecture:

```text
src/
├── app.js                      # Express App Configuration (Middlewares, CORS, Routes)
├── server.js                   # Application Entry Point & Server Initialization
├── config/
│   └── db.js                   # MongoDB Connection Logic
├── controllers/
│   ├── auth.controller.js      # Register, Login & User Profile logic
│   └── enquiry.controller.js   # Submit, Fetch, and Claim leads logic
├── middlewares/
│   ├── auth.middleware.js      # JWT Token Verification & Route Protection
│   ├── validate.middleware.js  # Runs express-validator checks
│   └── errorHandler.js         # Global JSON Error Handler
├── models/
│   ├── Employee.model.js       # Counselor Schema (Mongoose)
│   └── Enquiry.model.js        # Lead Schema (Mongoose)
├── routes/
│   ├── auth.routes.js          # Authentication Endpoints
│   └── enquiry.routes.js       # Enquiry Endpoints
├── utils/
│   ├── asyncHandler.js         # Wrapper to handle async/await try/catch blocks
│   └── generateToken.js        # Helper to sign JWTs
└── validators/
    ├── auth.validator.js       # Auth request schemas
    └── enquiry.validator.js    # Enquiry request schemas
```

---

## ⚙️ Installation & Setup

### 1. Clone the repository and install dependencies
```bash
npm install
```

### 2. Environment Configuration
Create a `.env` file in the root directory (or rename `.env.example`).
```env
PORT=3000
NODE_ENV=development
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.../
JWT_SECRET=your_super_secret_jwt_key
JWT_EXPIRES_IN=7d
```

### 3. Start the Server
```bash
# For Development (using nodemon)
npm run dev

# For Production
npm start
```

---

## 📖 API Documentation

**Base URL**: `http://localhost:3000/api`

### 1. Authentication
*All routes here are prefixed with `/api/auth`*

| Method | Endpoint    | Auth | Description |
|--------|------------|------|-------------|
| POST   | `/register`| ❌   | Register a new counselor. Requires `name`, `email`, `password`. |
| POST   | `/login`   | ❌   | Login to get a JWT token. Requires `email`, `password`. |
| GET    | `/me`      | ✅   | Returns the profile of the currently logged-in counselor. |

### 2. Enquiries (Leads)
*All routes here are prefixed with `/api/enquiries`*

> **Note on Auth (✅)**: Protected routes require the `Authorization` header formatted as: `Bearer <token>`

| Method | Endpoint    | Auth | Description |
|--------|------------|------|-------------|
| POST   | `/`        | ❌   | **Submit Enquiry**: Public form endpoint. Requires `name`, `email`, `courseInterest`. |
| GET    | `/public`  | ✅   | **View Unclaimed**: Fetch all leads where `isClaimed = false`. Supports pagination (`?page=1&limit=20`). |
| GET    | `/my`      | ✅   | **View Claimed**: Fetch all leads claimed by the logged-in counselor. |
| PATCH  | `/:id/claim`| ✅   | **Claim Lead**: Marks a lead as claimed by the logged-in counselor. Fails with `409` if already claimed. |
| GET    | `/:id`     | ✅   | **Get Details**: Fetch a single lead by ID. Rejects access if claimed by someone else. |

---

## 🧠 Design Decisions & Best Practices

1. **Separation of Concerns**: Routes, Controllers, Models, and Validation rules are kept strictly separate. This makes the codebase scalable and highly testable.
2. **Global Async Error Handling**: Instead of wrapping every controller in `try/catch` blocks, an `asyncHandler` utility intercepts promises and passes errors to the Global Express Error Handler.
3. **Database Indexing**: The `Enquiry` model has a compound index on `{ isClaimed: 1, claimedBy: 1 }` to ensure extremely fast queries when fetching public or private leads.
4. **Data Sanitization**: Passwords are never sent back in API responses (`select: false` in Mongoose).
5. **Secure Claiming**: A strict lock mechanism ensures that if two counselors attempt to claim the exact same lead simultaneously, only the first one succeeds, and the other receives a `409 Conflict` error.
