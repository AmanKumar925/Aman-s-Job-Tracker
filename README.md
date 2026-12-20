<div align="center">

# 💼 Aman's JobTracker

**Track every job application in one place: add, edit, filter and follow each one from *Applied* to *Offer*.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://aman-s-job-tracker.vercel.app)
[![API](https://img.shields.io/badge/API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)](https://job-tracker-api-oszp.onrender.com/api/health)

![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?logo=node.js&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-TiDB_Cloud-4479A1?logo=mysql&logoColor=white)
![JWT](https://img.shields.io/badge/Auth-JWT-000000?logo=jsonwebtokens&logoColor=white)

[Live app](https://aman-s-job-tracker.vercel.app) · [API health check](https://job-tracker-api-oszp.onrender.com/api/health) · [API reference](#-api-reference) · [Run locally](#-run-it-locally)

</div>

---

## 🔑 Try it now

| | |
|---|---|
| **Live app** | https://aman-s-job-tracker.vercel.app |
| **Demo login** | `demo@example.com` |
| **Demo password** | `Demo@12345` |

> ⏳ The API runs on Render's free plan, so the **first request after a quiet period can take up to a minute** while the server wakes up.

## ✨ Features

- 🔐 **Sign up and log in** with secure password hashing (bcrypt) and JWT sessions
- ➕ **Add, edit and delete** applications (company, job title, status, date, notes)
- 🔎 **Search** by company or job title, and **filter by status**
- 📊 **Live counts** for every status: Applied, Interview, Offer, Rejected, Withdrawn
- 🔒 **Private data**: every user only sees their own applications
- ✅ **Validated input**: real calendar dates and length limits, with clear `400` messages
- 🧱 **Clean API**: separate route files, one central error handler and a JSON 404
- 🔄 **Refresh-safe routing**: pages like `/login` still work after a reload on Vercel

## 🧰 Tech stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, React Router, Axios, lucide-react |
| **Backend** | Node.js, Express 4, `jsonwebtoken`, `bcryptjs`, Helmet, CORS, `express-rate-limit` |
| **Database** | MySQL, hosted on TiDB Cloud (via `mysql2`) |
| **Hosting** | Vercel (client) · Render (API) · TiDB Cloud (database) |

## 🏗️ How it works

```mermaid
flowchart LR
    A[React app on Vercel] -- Axios + Bearer token --> B[Express API on Render]
    B --> C{checkLogin}
    C -- valid token --> D[Validate input]
    D --> E[(MySQL / TiDB)]
    E --> B
    C -- invalid or expired --> F[401 JSON]
    B -- JSON --> A
```

### Authentication, step by step

```mermaid
sequenceDiagram
    participant U as Browser
    participant S as Express API
    participant D as Database
    U->>S: POST /api/auth/login (email, password)
    S->>D: find user by email
    S->>S: compare password with bcrypt hash
    S-->>U: JWT (signed with JWT_SECRET, expires in 7 days)
    U->>U: save token in localStorage
    U->>S: GET /api/applications (Authorization: Bearer token)
    S->>S: verify signature and expiry
    S->>D: SELECT ... WHERE user_id = id from token
    S-->>U: only this user's applications
```

1. **Created**: on register or login, `server/utils/token.js` signs a JWT containing the user id.
2. **Stored**: the client keeps it in `localStorage` (`client/src/context/AuthContext.jsx`).
3. **Sent**: an Axios interceptor in `client/src/services/api.js` adds `Authorization: Bearer <token>` to every request.
4. **Checked**: `server/middleware/auth.js` verifies the token and loads the user into `req.user`. Every application query filters by `user_id = req.user.id`, so users can't reach each other's data.

## 📁 Project structure

```
Aman-s-Job-Tracker/
├── client/                          React app (Vercel)
│   ├── vercel.json                  rewrites every path to index.html
│   └── src/
│       ├── pages/                   AuthPage, Dashboard, ApplicationEditor
│       ├── components/              Layout, ApplicationForm, StatusBadge, ProtectedRoute
│       ├── context/AuthContext.jsx  login state and token storage
│       └── services/api.js          Axios instance + token interceptor
├── server/                          Express API (Render)
│   ├── server.js                    starts the server
│   ├── app.js                       middleware, routers, 404 and error handler
│   ├── db.js                        MySQL connection pool
│   ├── routes/
│   │   ├── auth.routes.js           register, login, me
│   │   └── applications.routes.js   CRUD for applications
│   ├── middleware/
│   │   ├── auth.js                  checkLogin (JWT check)
│   │   └── errorHandler.js          JSON 404 + central error handler
│   ├── utils/                       validators, token, HttpError, asyncHandler
│   └── scripts/seed-demo.js         creates the demo account
└── database/schema.sql              tables: users, applications
```

## 🚀 Run it locally

**Requirements:** Node.js 18+ and MySQL 8 (or MariaDB).

**1. Create the database**

```bash
mysql -u root -p < database/schema.sql
```

**2. Start the API** (terminal 1)

```bash
cd server
cp .env.example .env        # then edit JWT_SECRET and the DB_* values
npm install
npm run seed:demo           # optional: demo login with sample data
npm run dev                 # http://localhost:5000
```

**3. Start the client** (terminal 2)

```bash
cd client
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm install
npm run dev                 # http://localhost:5173
```

> Windows: use `copy` instead of `cp`. `START.bat` can launch both servers once the steps above have been done once.

### Environment variables

**Server** (`server/.env`, template in `server/.env.example`)

| Variable | Description |
|---|---|
| `PORT` | API port (default `5000`) |
| `CLIENT_URL` | Website address allowed by CORS (your Vercel URL in production, no trailing `/`) |
| `JWT_SECRET` | Long random string used to sign tokens. **The server refuses to start without it** |
| `DB_HOST` `DB_PORT` `DB_USER` `DB_PASSWORD` `DB_NAME` | Database connection |
| `DB_SSL` | `true` for hosted databases such as TiDB Cloud, `false` for local MySQL |

**Client** (`client/.env`): `VITE_API_URL` is the API address including `/api`.

> 🔒 Never commit a real `.env` file. Only the `.env.example` templates belong in Git.

## 📡 API reference

Base URL: `https://job-tracker-api-oszp.onrender.com/api`

All request and response bodies are JSON. Routes marked 🔒 need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Checks that the API and database are connected |
| `POST` | `/auth/register` | Body `{ name, email, password }` → `201 { token, user }` |
| `POST` | `/auth/login` | Body `{ email, password }` → `{ token, user }` |
| `GET` | `/auth/me` 🔒 | Returns the logged-in user |
| `GET` | `/applications` 🔒 | Lists your applications |
| `GET` | `/applications/:id` 🔒 | Gets one application |
| `POST` | `/applications` 🔒 | Body `{ company, role, status, appliedDate, notes }` → `201` |
| `PUT` | `/applications/:id` 🔒 | Updates an application |
| `DELETE` | `/applications/:id` 🔒 | Deletes an application |

<details>
<summary><b>Validation rules</b></summary>

| Field | Rule |
|---|---|
| `name` | 2 to 100 characters |
| `email` | valid format, up to 255 characters |
| `password` | at least 8 characters, at most 72 bytes |
| `company`, `role` | required, up to 150 characters each |
| `notes` | optional, up to 5000 characters |
| `status` | one of `Applied`, `Interview`, `Offer`, `Rejected`, `Withdrawn` |
| `appliedDate` | a real `YYYY-MM-DD` date, not before 1970 and not in the future |
| `:id` | a positive whole number |

</details>

<details>
<summary><b>Error responses</b></summary>

Every error returns JSON in the same shape:

```json
{ "success": false, "message": "Please enter a valid application date." }
```

| Status | Meaning |
|---|---|
| `400` | Invalid input (bad date, field too long, malformed JSON, bad id) |
| `401` | Missing, invalid or expired token, or wrong email or password |
| `404` | Unknown route, or the application doesn't exist for this user |
| `409` | Email already registered |
| `500` | Unexpected server error (details are logged on the server, not sent) |

</details>

## ☁️ Deployment

| Part | Platform | Notes |
|---|---|---|
| Client | Vercel | Root directory `client`. Set `VITE_API_URL`. `vercel.json` rewrites all paths to `index.html` so refreshing `/login` works |
| API | Render | Set `CLIENT_URL`, `JWT_SECRET`, `DB_*` and `DB_SSL=true` |
| Database | TiDB Cloud | Run `database/schema.sql`, then `npm run seed:demo` for the demo account |

## 🧪 What I learned / key decisions

- Splitting the API with `express.Router` keeps each file short and focused.
- One central error handler replaces repeated `try/catch` blocks and guarantees consistent JSON errors.
- Checking input before it reaches the database turns confusing `500` errors into helpful `400` messages.
- Taking the user id from the verified token, never from the request body, is what keeps each user's data private.

## 👤 Author

**Aman Kumar** · [GitHub @AmanKumar925](https://github.com/AmanKumar925)

---

<div align="center">

If you like this project, give it a ⭐

</div>