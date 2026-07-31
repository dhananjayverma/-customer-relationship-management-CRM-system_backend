# CRM Backend REST API

A production-ready Customer Relationship Management (CRM) backend built with **Node.js**, **Express**, **MongoDB (Mongoose)**, and **JWT**.

---

## Tech Stack

| Layer         | Technology            |
|---------------|-----------------------|
| Runtime       | Node.js               |
| Framework     | Express 4             |
| Database      | MongoDB via Mongoose  |
| Auth          | JSON Web Tokens (JWT) |
| Validation    | express-validator     |
| Password Hash | bcryptjs (salt = 12)  |
| Logging       | morgan                |

---

## Project Structure

```
src/
├── server.js                   # Entry point
├── app.js                      # Express app setup
├── config/
│   └── db.js                   # MongoDB connection
├── models/
│   ├── Employee.model.js       # Counselor schema
│   └── Enquiry.model.js        # Lead / enquiry schema
├── controllers/
│   ├── auth.controller.js      # Register, Login, Me
│   └── enquiry.controller.js   # Submit, List, Claim
├── routes/
│   ├── auth.routes.js
│   └── enquiry.routes.js
├── middlewares/
│   ├── auth.middleware.js      # JWT protect guard
│   ├── validate.middleware.js  # express-validator runner
│   └── errorHandler.js        # Global error handler
├── validators/
│   ├── auth.validator.js
│   └── enquiry.validator.js
└── utils/
    ├── generateToken.js        # JWT generator
    └── asyncHandler.js         # try/catch wrapper
```

---

## Setup

### 1. Clone & install

```bash
npm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/crm_db
JWT_SECRET=your_super_secret_key
JWT_EXPIRES_IN=7d
```

### 3. Run

```bash
# Development (auto-reload)
npm run dev

# Production
npm start
```

---

## API Reference

All protected routes require:
```
Authorization: Bearer <token>
```

### Auth Endpoints

| Method | Endpoint             | Auth     | Description                      |
|--------|----------------------|----------|----------------------------------|
| POST   | `/api/auth/register` | No       | Register a new employee          |
| POST   | `/api/auth/login`    | No       | Login and receive JWT            |
| GET    | `/api/auth/me`       | JWT      | Get current employee profile     |

#### POST `/api/auth/register`
```json
{
  "name": "John Doe",
  "email": "john@company.com",
  "password": "secret123"
}
```

#### POST `/api/auth/login`
```json
{
  "email": "john@company.com",
  "password": "secret123"
}
```

---

### Enquiry Endpoints

| Method | Endpoint                   | Auth | Description                               |
|--------|----------------------------|------|-------------------------------------------|
| POST   | `/api/enquiries`           | No   | Submit a new lead form (prospect)         |
| GET    | `/api/enquiries/public`    | JWT  | Fetch all unclaimed (public) enquiries    |
| GET    | `/api/enquiries/my`        | JWT  | Fetch leads claimed by logged-in user     |
| PATCH  | `/api/enquiries/:id/claim` | JWT  | Claim a public enquiry (makes it private) |
| GET    | `/api/enquiries/:id`       | JWT  | Get a single enquiry by ID                |

#### POST `/api/enquiries` (Public Lead Form)
```json
{
  "name": "Alice Smith",
  "email": "alice@gmail.com",
  "phone": "+919876543210",
  "courseInterest": "Full Stack Development",
  "message": "I saw your ad online and I am interested."
}
```

#### GET `/api/enquiries/public?page=1&limit=20`
Returns all enquiries where `isClaimed = false`.

#### GET `/api/enquiries/my?page=1&limit=20`
Returns all enquiries claimed by the currently authenticated counselor.

#### PATCH `/api/enquiries/:id/claim`
No request body required. Claims the enquiry — sets `isClaimed: true` and `claimedBy` to the logged-in counselor. Returns `409` if already claimed.

---

## Business Logic Summary

1. **Employees/Counselors** register with email and password and receive a JWT.
2. **Prospects** fill the public enquiry form (no login needed).
3. All employees can see **unclaimed enquiries** via `GET /public`.
4. An employee **claims** an enquiry — it becomes private to that counselor.
5. A claimed enquiry is **no longer visible** to other counselors.
6. Each counselor can see **their own claimed leads** via `GET /my`.

---

## Error Response Shape

```json
{
  "success": false,
  "message": "Human-readable error message",
  "errors": [
    { "field": "email", "message": "Please provide a valid email" }
  ]
}
```
