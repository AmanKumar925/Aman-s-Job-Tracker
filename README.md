# Aman's JobTracker

A full-stack job application tracker. Sign up, log in, then add, edit, filter and delete your applications. Every user only sees their own data.

- **Live app:** https://aman-s-job-tracker.vercel.app
- **API:** https://job-tracker-api-oszp.onrender.com/api/health
- **Demo login:** `demo@example.com` / `Demo@12345`

## Tech stack

| Layer | Tools |
|---|---|
| Client | React 18, Vite, React Router, Axios |
| Server | Node.js, Express 4, JWT (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, `express-rate-limit` |
| Database | MySQL (TiDB Cloud in production) via `mysql2` |

## Project structure

```
client/                      React app (deployed on Vercel, see vercel.json)
server/
  server.js                  starts the HTTP server
  app.js                     middleware, mounts routers, 404 + error handler
  db.js                      MySQL connection pool
  routes/auth.routes.js      /api/auth/*
  routes/applications.routes.js  /api/applications/*
  middleware/auth.js         checkLogin (verifies the JWT)
  middleware/errorHandler.js JSON 404 + central error handler
  utils/validators.js        input checks (dates, lengths, ids)
  utils/token.js             creates the JWT
  scripts/seed-demo.js       creates the demo account
database/schema.sql          tables
```

## Run it locally

Requirements: Node 18+ and MySQL 8 (or MariaDB).

1. **Database**
   ```bash
   mysql -u root -p < database/schema.sql
   ```
2. **Server**
   ```bash
   cd server
   cp .env.example .env      # then edit JWT_SECRET and the DB_* values
   npm install
   npm run seed:demo         # optional: creates the demo login with sample data
   npm run dev               # http://localhost:5000
   ```
3. **Client** (new terminal)
   ```bash
   cd client
   cp .env.example .env      # VITE_API_URL=http://localhost:5000/api
   npm install
   npm run dev               # http://localhost:5173
   ```

On Windows, `START.bat` launches both after the steps above are done once.

### Environment variables

Server (`server/.env`, see `server/.env.example`):

| Variable | Purpose |
|---|---|
| `PORT` | API port (default 5000) |
| `CLIENT_URL` | Browser origin allowed by CORS (your Vercel URL in production) |
| `JWT_SECRET` | Secret used to sign tokens. The server refuses to start without it |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | MySQL connection |
| `DB_SSL` | `true` for hosted databases that need TLS (TiDB Cloud) |

Client (`client/.env`): `VITE_API_URL`, the API base URL including `/api`.

## Deployment notes

- `client/vercel.json` rewrites every path to `index.html`, so refreshing `/login` or `/applications/3/edit` works on Vercel.
- Set `VITE_API_URL` in the Vercel project settings, and `CLIENT_URL`, `JWT_SECRET`, `DB_*` and `DB_SSL=true` on the API host.

## API

Base path `/api`. All bodies are JSON. Routes marked 🔒 need the header `Authorization: Bearer <token>`.

| Method | Route | Description |
|---|---|---|
| GET | `/health` | API and database check |
| POST | `/auth/register` | `{ name, email, password }` → `201 { token, user }` |
| POST | `/auth/login` | `{ email, password }` → `{ token, user }` |
| GET | `/auth/me` 🔒 | Current user |
| GET | `/applications` 🔒 | List your applications |
| GET | `/applications/:id` 🔒 | One application |
| POST | `/applications` 🔒 | `{ company, role, status, appliedDate, notes }` → `201` |
| PUT | `/applications/:id` 🔒 | Update an application |
| DELETE | `/applications/:id` 🔒 | Delete an application |

**Validation limits:** name 100, email 255, company 150, job title 150, notes 5000 characters; password 8 to 72 bytes. `appliedDate` must be a real `YYYY-MM-DD` date, not before 1970 and not in the future. `status` is one of `Applied`, `Interview`, `Offer`, `Rejected`, `Withdrawn`.

**Errors** always return JSON `{ "success": false, "message": "..." }`:
`400` invalid input, `401` missing/invalid/expired token, `404` unknown route or record, `409` email already registered, `500` unexpected server error.

## How authentication works

1. **Created:** on register/login the server checks the password with bcrypt and signs a JWT containing the user id (`utils/token.js`, 7 day expiry, signed with `JWT_SECRET`).
2. **Stored:** the client keeps it in `localStorage` under `job_tracker_token` (`AuthContext.jsx`).
3. **Sent:** an Axios request interceptor (`services/api.js`) adds `Authorization: Bearer <token>` to every request.
4. **Checked:** `middleware/auth.js` verifies the signature and expiry, loads the user, and sets `req.user`. Every application query filters by `user_id = req.user.id`, which is why users only see their own data.
