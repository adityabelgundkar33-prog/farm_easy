# The FarmEasy - Backend

Backend API for **The FarmEasy**, a farm produce marketplace (final-year college project).

## Tech Stack

- Node.js + Express.js
- MongoDB + Mongoose (connection prepared, models not yet implemented)
- JWT and bcrypt will be added later for authentication

## Getting Started

1. Install dependencies:
   ```bash
   npm install
   ```

2. Configure environment variables in `.env`:
   - `PORT` - server port (default: 5000)
   - `MONGODB_URI` - MongoDB connection string

3. Run in development mode (auto-restarts on file changes):
   ```bash
   npm run dev
   ```

   Or run once without auto-restart:
   ```bash
   npm start
   ```

## Project Structure

```
backend/
├── config/       # Configuration files (e.g., database connection)
├── controllers/  # Route handler functions (business logic) - added later
├── models/       # Mongoose data models (schemas) - added later
├── routes/       # Express route definitions
├── middleware/   # Custom Express middleware (e.g., auth) - added later
├── .env          # Environment variables (not committed to git)
├── .gitignore    # Files/folders ignored by git
├── server.js     # Application entry point
└── package.json  # Project metadata and dependencies
```

## Available Endpoints

| Method | Endpoint              | Description                              |
| ------ | --------------------- | ---------------------------------------- |
| GET    | `/api/health`         | Health check - confirms server is running |
| POST   | `/api/auth/register`  | Register a new user (password is hashed) |
| POST   | `/api/auth/login`     | Login - returns a JWT token              |
| GET    | `/api/users/profile`  | Get own profile (JWT required)           |
| PUT    | `/api/users/profile`  | Update own profile (JWT required)        |
| POST   | `/api/equipment`      | Add equipment (equipment_owner only)     |
| GET    | `/api/equipment`      | List all available equipment             |
| GET    | `/api/equipment/:id`  | Get equipment details                    |
| PUT    | `/api/equipment/:id`  | Update equipment (owner only)            |
| DELETE | `/api/equipment/:id`  | Delete equipment (owner only)            |
| POST   | `/api/labour`         | Register labour profile (labourer only)  |
| GET    | `/api/labour`         | List labourers (`?location=` filter)     |
| GET    | `/api/labour/:id`     | Get labourer details                     |
| PUT    | `/api/labour/:id`     | Update labour profile (owner only)       |
| DELETE | `/api/labour/:id`     | Delete labour profile (owner only)       |
| POST   | `/api/bookings`       | Create booking (equipment or labour)     |
| GET    | `/api/bookings`       | My bookings (as booker or item owner)    |
| GET    | `/api/bookings/:id`   | Get booking details                      |
| PUT    | `/api/bookings/:id/status` | Accept/reject booking (item owner)  |
| PUT    | `/api/bookings/:id/cancel` | Cancel booking (booker only)        |
| GET    | `/api/weather/current?city=` | Current weather for a city       |
| GET    | `/api/weather/forecast?city=` | 5-day forecast for a city       |
| GET    | `/api/schemes`          | List active schemes (`?search=`, `?category=`, `?state=`) |
| GET    | `/api/schemes/:id`      | Get scheme details                     |
| POST   | `/api/schemes`          | Create scheme (admin only)             |
| PUT    | `/api/schemes/:id`      | Update scheme (admin only)             |
| DELETE | `/api/schemes/:id`      | Delete scheme (admin only)             |
| GET    | `/api/notifications`    | List my notifications (`?unread=true`) |
| GET    | `/api/notifications/unread-count` | Unread notification count    |
| PUT    | `/api/notifications/:id/read` | Mark one notification read      |
| PUT    | `/api/notifications/read-all` | Mark all notifications read    |
| DELETE | `/api/notifications/:id` | Delete a notification                |
| GET    | `/api/information`       | List articles (farmers: published only; `?search=`, `?category=`) |
| GET    | `/api/information/:id`   | Get article (published only for non-admins) |
| POST   | `/api/information`       | Create article (admin only)         |
| PUT    | `/api/information/:id`   | Update article (admin only)         |
| DELETE | `/api/information/:id`   | Delete article (admin only)         |
| POST   | `/api/disease-detection` | Submit plant image for detection    |
| GET    | `/api/disease-detection` | My detection reports (`?status=`)   |
| GET    | `/api/disease-detection/:id` | Get own report                  |
| DELETE | `/api/disease-detection/:id` | Delete own report               |
| PUT    | `/api/disease-detection/:id/request-review` | Request expert review |
| PUT    | `/api/disease-detection/:id/review` | Add expert notes (admin) |

Protected routes can use the `protect` middleware from
`middleware/authMiddleware.js` (expects `Authorization: Bearer <token>`).

## Notes

- The database connection is prepared in `config/db.js` but will only attempt
  to connect if `MONGODB_URI` is set. The server runs fine without MongoDB
  for now.
- JWT authentication and password hashing (bcrypt) will be implemented in a
  later phase.
