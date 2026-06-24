# ⚙️ Equipment Rental Marketplace — Kenya

A full-stack equipment rental marketplace built for the Kenyan market. Users can list equipment for rent, browse available items, book rentals, and pay via **M-Pesa Daraja API**. Built with a modern React frontend and a Node.js/Express backend.

---

## 🧰 Tech Stack

| Layer     | Technology                                                   |
| --------- | ------------------------------------------------------------ |
| Frontend  | React 19, TypeScript, Tailwind CSS, Zustand, React Router   |
| Backend   | Node.js, Express, TypeScript, Mongoose                       |
| Database  | MongoDB                                                      |
| Payments  | M-Pesa Daraja API (STK Push), Stripe                         |
| Media     | Cloudinary (image upload & transformation)                   |
| Auth      | JWT (JSON Web Tokens)                                        |
| Email     | Nodemailer (email verification)                              |

---

## 🚀 Features

- **User Authentication** — Register, login, email verification, role-based access (renter / owner / admin)
- **Equipment Listings** — Create, edit, delete listings with multiple images; search, filter, and pagination
- **Booking System** — Date selection, cost calculation, approve/reject by owner, auto-complete tracking
- **Payments** — M-Pesa STK Push (sandbox); Stripe integration for card payments
- **Reviews & Ratings** — Star rating (1-5), comments, per-booking constraint; aggregate ratings on listings
- **Dashboards** — Renter dashboard (active/completed bookings) and Owner dashboard (listings, earnings, incoming requests)
- **Responsive UI** — Tailwind CSS, mobile-friendly layout, loading skeletons, toast notifications

---

## 📦 Project Structure

```
equipment-rental/
├── client/                  # React frontend (Vite)
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page components
│   │   ├── services/        # API service functions
│   │   ├── store/           # Zustand state stores
│   │   └── types/           # TypeScript interfaces
│   ├── .env.example
│   └── package.json
├── server/                  # Express backend
│   ├── src/
│   │   ├── config/          # Cloudinary config
│   │   ├── controllers/     # Route handlers
│   │   ├── middlewares/      # Auth, error handling, upload
│   │   ├── models/          # Mongoose schemas
│   │   ├── routes/          # Express routers
│   │   ├── services/        # Business logic (M-Pesa, etc.)
│   │   ├── types/           # TypeScript types
│   │   └── utils/           # Helpers (ApiError, asyncHandler)
│   ├── .env.example
│   └── package.json
├── .gitignore
└── README.md
```

---

## 🛠️ Running Locally

### Prerequisites

- **Node.js** >= 18
- **MongoDB** running locally or a cloud URI (MongoDB Atlas)
- **Cloudinary** account (free tier)
- **M-Pesa Daraja** sandbox credentials (optional for payment testing)
- **ngrok** (for M-Pesa callback tunnel)

### 1. Clone & Install Dependencies

```bash
git clone <repo-url>
cd equipment-rental

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 2. Environment Variables

Copy the example env files and fill in your values:

```bash
# Server
cp server/.env.example server/.env

# Client
cp client/.env.example client/.env
```

**`server/.env`** — Required fields:

| Variable            | Description                               |
| ------------------- | ----------------------------------------- |
| `MONGODB_URI`       | MongoDB connection string                 |
| `JWT_SECRET`        | Secret key for signing JWT tokens         |
| `CLOUDINARY_*`      | Cloudinary API credentials                |
| `MPESA_*`           | M-Pesa Daraja API sandbox credentials     |
| `SMTP_*`            | Gmail App Password for email verification |

**`client/.env`**:

| Variable            | Description                    |
| ------------------- | ------------------------------ |
| `VITE_API_BASE_URL` | Backend API URL (default 5001) |

### 3. Start Development Servers

```bash
# Terminal 1 — Backend
cd server
npm run dev

# Terminal 2 — Frontend
cd client
npm run dev
```

The API runs on `http://localhost:5001` and the client on `http://localhost:5173`.

### 4. M-Pesa Callback Tunnel (optional)

If testing M-Pesa payments, start ngrok:

```bash
ngrok http 5001
```

Update `MPESA_CALLBACK_URL` in `server/.env` with your ngrok URL.

---

## 📄 API Overview

| Method | Path                            | Auth     | Description                    |
| ------ | ------------------------------- | -------- | ------------------------------ |
| POST   | /api/auth/register              | ❌       | Register a new user            |
| POST   | /api/auth/login                 | ❌       | Login                          |
| GET    | /api/equipment                  | ❌       | List equipment (public)        |
| GET    | /api/equipment/:id              | ❌       | Single equipment details       |
| POST   | /api/equipment                  | ✅ Owner | Create listing                 |
| POST   | /api/bookings                   | ✅ User  | Create booking                 |
| POST   | /api/payments/stk-push          | ✅ User  | Initiate M-Pesa STK Push       |
| POST   | /api/reviews                    | ✅ User  | Submit review (completed only) |
| GET    | /api/reviews/equipment/:id      | ❌       | Get reviews for equipment      |

---

## 🧪 Scripts

| Command          | Directory | Description                  |
| ---------------- | --------- | ---------------------------- |
| `npm run dev`    | both      | Start dev server (hot reload) |
| `npm run build`  | both      | Production build              |
| `npm run start`  | server    | Start production server       |
| `tsc --noEmit`   | both      | TypeScript type-check         |

---

## 📝 License

MIT
