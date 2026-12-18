# CampusFix

CampusFix is a campus complaint and maintenance reporting application built with React, Vite, Express, and MongoDB.

## Features

- Student registration and login
- Campus issue reporting with category, location, and description
- Personal complaint history and status tracking
- Admin complaint management, filtering, status updates, and resolution notes
- Responsive premium dashboard for JNTUH-University
- Interactive report submission, search, filters, notifications, and report details

## Screenshots

### Dashboard Overview

![CampusFix dashboard overview](docs/screenshots/dashboard-overview.png)

### Recent Reports

![CampusFix recent reports](docs/screenshots/recent-reports.png)

### Campus Updates

![CampusFix campus updates](docs/screenshots/campus-updates.png)

## Project Structure

```text
CampusFix/
|- client/
|  |- app/
|  |- components/
|  |- lib/
|  |- public/
|  |- src/
|  |- package.json
|  |- vite.config.js
|- server/
|  |- config/
|  |- middleware/
|  |- models/
|  |- routes/
|  |- server.js
|  |- seed.js
|  |- package.json
|- docs/
|  |- screenshots/
|- .gitignore
|- README.md
```

## Requirements

- Node.js 18 or newer
- npm
- MongoDB Atlas or a local MongoDB instance

## Setup

### 1. Configure the backend

```powershell
cd server
npm install
Copy-Item .env.example .env
```

Edit `server/.env` and provide:

```env
MONGODB_URI=mongodb+srv://USER:PASSWORD@cluster.mongodb.net/campusfix
JWT_SECRET=replace-with-a-long-random-secret
PORT=5000
CLIENT_URL=http://localhost:5173
ADMIN_NAME=Campus Admin
ADMIN_EMAIL=admin@campus.edu
ADMIN_PASSWORD=Admin@12345
```

Create the initial admin account:

```powershell
npm run seed
```

Start the backend:

```powershell
npm run dev
```

The API runs at `http://localhost:5000`.

### 2. Start the frontend

In another terminal:

```powershell
cd client
npm install
npm run dev
```

The frontend runs at `http://localhost:5173`.

## Commands

### Frontend

```powershell
npm run dev
npm run build
npm run preview
```

### Backend

```powershell
npm start
npm run dev
npm run seed
```

## API Routes

| Method | Route | Access |
|---|---|---|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Logged-in user |
| POST | `/api/complaints` | Student |
| GET | `/api/complaints/mine` | Logged-in user |
| GET | `/api/complaints` | Admin |
| GET | `/api/complaints/stats` | Admin |
| PATCH | `/api/complaints/:id` | Admin |
| DELETE | `/api/complaints/:id` | Admin |

## Debugging and Development

The project errors and integration issues were debugged using **CodeZero**. CodeZero was used to trace frontend/backend integration, resolve Vite build issues, verify API connectivity, and confirm the final dashboard and authentication routes.

## Security

- Never commit `server/.env`.
- Replace the example database URI and JWT secret before running the application.
- Change the seeded admin password before using the project in production.
