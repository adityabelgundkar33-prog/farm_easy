# 🌾 FarmEasy

**FarmEasy** is a comprehensive full-stack agricultural marketplace and services platform. It seamlessly connects farmers, equipment owners, and agricultural laborers in a unified ecosystem. The platform features equipment rentals, labor hiring, AI-powered plant disease detection, real-time weather insights, and an information hub for government schemes.

---

## ✨ Key Features

- 🔐 **Secure Authentication**: Role-based access control (Farmer, Equipment Owner, Laborer, Admin) with JWT and bcrypt password hashing.
- 🚜 **Equipment Marketplace**: Browse, list, and rent agricultural machinery and tools.
- 👷 **Labor Hiring Portal**: Connect with skilled agricultural workers based on location and expertise.
- 📅 **Booking Management**: End-to-end transaction tracking for equipment rentals and labor hiring.
- 🌿 **AI Disease Detection**: Upload plant images to get instant AI-powered disease predictions and treatment recommendations.
- 🌦️ **Weather Integration**: Real-time weather forecasts to aid in agricultural planning.
- 🏛️ **Government Schemes & Info Hub**: Accessible database of agricultural subsidies, schemes, and educational articles.
- 🔔 **Real-time Notifications**: In-app alerts for booking updates, messages, and system announcements.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS 4
- **Routing**: React Router DOM v7
- **State Management**: React Context API
- **UI/UX**: Framer Motion (animations), Lucide React (icons)
- **HTTP Client**: Axios (with automated JWT interceptors)

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js v5
- **Database**: MongoDB + Mongoose v9
- **Authentication**: JSON Web Tokens (JWT) + bcryptjs
- **Architecture**: MVC + Service Layer Pattern

---

## 📂 Project Structure

```text
farm_easy/
├── backend/                 # Node.js/Express REST API
│   ├── config/              # Database and environment configuration
│   ├── controllers/         # Business logic and route handlers
│   ├── middleware/          # Auth validation and error handling
│   ├── models/              # Mongoose schemas (User, Equipment, Labour, Booking, etc.)
│   ├── routes/              # API endpoint definitions
│   ├── services/            # External service integrations (e.g., AI Disease Detection)
│   ├── server.js            # Application entry point
│   └── package.json         # Backend dependencies and scripts
│
└── frontend/                # React/Vite client application
    ├── public/              # Static assets
    ├── src/
    │   ├── components/      # Reusable UI components (Navbar, Cards, Forms, etc.)
    │   ├── context/         # Global state (Auth, Notifications, Toasts)
    │   ├── pages/           # Top-level route views (Home, Dashboard, Marketplace, etc.)
    │   ├── services/        # Centralized API call wrappers (Axios)
    │   └── App.jsx          # Main React component with routing
    ├── vite.config.js       # Vite configuration (includes dev server proxy)
    └── package.json         # Frontend dependencies and scripts
