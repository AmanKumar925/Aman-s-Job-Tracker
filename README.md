# Aman's Job Tracker

A full-stack job application tracker built with React, Vite, Node.js, Express, MySQL, JWT and bcrypt.

## Features
- Sign up and log in with hashed passwords and JWT authentication
- Private applications: each API request is scoped to the authenticated user
- Create, view, edit and delete job applications
- Status filters, company search and status summary counts
- Responsive dashboard and controlled forms with client/server validation
- Straightforward Express routes with basic try/catch error handling

## Requirements
- Node.js 20+
- MySQL 8+
- npm

## 1. Create the database

Open MySQL Workbench or the MySQL command line and run `database/schema.sql`.

The schema creates the `job_tracker` database and the `users` and `applications` tables.

## 2. Configure the backend

```bash
cd server
npm install
```

Copy `.env.example` to `.env` and set your MySQL credentials and a long random JWT secret.

```env
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=job_tracker
JWT_SECRET=replace_with_a_long_random_secret
JWT_EXPIRES_IN=7d
```

Start the API:

```bash
npm run dev
```

API health check: `http://localhost:5000/api/health`

## 3. Configure the React frontend

Open a second terminal:

```bash
cd client
npm install
```

Copy `.env.example` to `.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

Start React:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Demo workflow
1. Register a new account from the sign-up page.
2. Add an application from the dashboard.
3. Search by company and filter by status.
4. Edit an application and update its status.
5. Delete an application.

There is no hard-coded demo user or sample application data. Each reviewer can create their own account.

## API routes

All application routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Log in |
| GET | `/api/auth/me` | Get the signed-in user |
| GET | `/api/applications` | List current user's applications |
| GET | `/api/applications/:id` | Get one application |
| POST | `/api/applications` | Create an application |
| PUT | `/api/applications/:id` | Update an application |
| DELETE | `/api/applications/:id` | Delete an application |
| GET | `/api/health` | API health check |

## Request flow
A React form sends JSON to the Express API using Axios. Express parses JSON, the route validates the input, the authentication middleware verifies the JWT, and the route queries MySQL through the connection pool. The API returns JSON and React updates the screen.

## Security notes
- Passwords are hashed with bcrypt; plain-text passwords are never stored.
- JWTs are verified by authentication middleware.
- Application queries always include the authenticated user's ID.
- SQL queries use parameter placeholders to prevent SQL injection.
- Never commit `.env` files or share production secrets.

## Deployment overview
- Push this repository to GitHub.
- Deploy `server` as a Node web service on a provider that supports Node.js.
- Provision a managed MySQL database and configure the backend environment variables.
- Deploy `client` as a static Vite site. Set `VITE_API_URL` to the deployed API URL plus `/api`.
- Set the backend `CLIENT_URL` to the deployed frontend URL.
- Free hosting plans and free MySQL availability/limits change. Confirm the provider's current free-tier terms before relying on it for the interview.

## Suggested Git history
Make focused commits as you complete each milestone, for example:
1. `chore: initialize React and Express project`
2. `feat: add MySQL schema and database connection`
3. `feat: implement registration and login`
4. `feat: add protected application CRUD routes`
5. `feat: build dashboard and application forms`
6. `style: make dashboard responsive`
7. `docs: add setup and deployment instructions`

## Project structure
```text
job-tracker/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── ...
├── server/
│   ├── server.js
│   ├── db.js
│   └── package.json
├── database/schema.sql
└── README.md
```
