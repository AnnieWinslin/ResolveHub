# ResolveHub – Service Request Management System

A clean, modern, and beginner-friendly full-stack web application for managing IT and workplace support tickets. Built with **React.js**, **Node.js**, **Express.js**, **MySQL (`mysql2`)**, **Bootstrap 5**, and **JWT Authentication**.

Designed for college final-year projects, easy local setup in VS Code, and technical placement interviews.

---

## Key Features

### Authentication & Role-Based Access
- **User Registration** (creates Employee accounts with bcrypt-hashed passwords)
- **User Login & Logout** (JWT verified on every protected request)
- **Two Roles**: `employee` and `admin`
- Separate dashboards and API authorization rules enforced on both backend and frontend

### Employee Dashboard
- View personal dashboard statistics (**Total**, **Open**, **In Progress**, **Resolved**)
- Create new support tickets with Title, Category, Priority, and Description
- Auto-generated unique readable Ticket IDs (`RH-1001`, `RH-1002`, ...)
- Filter own tickets by status or priority and search by ID/title/category
- View full ticket details, resolution progress timeline, and administrator notes

### Admin Management Console
- View all tickets submitted across all employees
- View organization-wide statistics (**Total Tickets**, **Pending Tickets**, **Resolved Tickets**, **High Priority Active**)
- Update **ticket status** (`Open`, `In Progress`, `Resolved`) directly from the table or details page
- Change **ticket priority** (`Low`, `Medium`, `High`) inline or from the details page
- Add optional **resolution / admin notes** on the ticket details page
- Delete tickets with a confirmation modal
- Search by Ticket ID, title, category, employee name, or employee email

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| **Frontend** | React 18, Vite, React Router DOM, Axios, Bootstrap 5, Bootstrap Icons, Custom CSS |
| **Backend** | Node.js, Express.js |
| **Database** | MySQL 8 (`mysql2/promise`, `users` and `tickets` tables) |
| **Authentication** | JSON Web Tokens (`jsonwebtoken`) & `bcryptjs` |

---

## Project Structure

```text
ResolveHub/
├── README.md
├── .gitignore
├── backend/
│   ├── .env.example
│   ├── package.json
│   ├── schema.sql
│   ├── server.js
│   ├── seed.js
│   ├── config/
│   │   └── db.js
│   ├── models/
│   │   ├── User.js
│   │   └── Ticket.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorMiddleware.js
│   ├── controllers/
│   │   ├── authController.js
│   │   └── ticketController.js
│   └── routes/
│       ├── authRoutes.js
│       └── ticketRoutes.js
└── frontend/
    ├── .env.example
    ├── index.html
    ├── package.json
    ├── vite.config.js
    └── src/ ...
```

---

## Setup & Installation Guide

### 1. Prerequisites
- **Node.js** (v18+ recommended)
- **MySQL Server 8** running locally (port `3306`)

### 2. Configure Environment Variables

Copy the example env files:
```powershell
copy backend\.env.example backend\.env
copy frontend\.env.example frontend\.env
```

Update `backend/.env` with your MySQL credentials:
```env
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=resolvehub

JWT_SECRET=replace_with_a_long_random_secret_string
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

> **Automatic schema setup:** On startup (and during seeding), `backend/config/db.js` automatically creates the `resolvehub` database and the `users` and `tickets` tables if they don't already exist. You can also view or import [backend/schema.sql](backend/schema.sql) manually in MySQL Workbench.

### 3. Install Backend Dependencies & Seed Sample Data

```bash
cd backend
npm install
npm run seed
```

### 4. Start the Backend Server

```bash
npm run dev
```

You should see:
```text
MySQL Connected: 127.0.0.1:3306/resolvehub
ResolveHub API running in development mode on port 5000
```

### 5. Install Frontend Dependencies & Start React App

Open a **second terminal**:
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

---

## Demo Login Credentials

After running `npm run seed`:

| Role | Email | Password |
| --- | --- | --- |
| **Admin** | `admin@resolvehub.com` | `Admin@123` |
| **Employee** | `rahul@resolvehub.com` | `Employee@123` |
| **Employee** | `priya@resolvehub.com` | `Employee@123` |

---

## REST API Reference

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | Server & MySQL connection status |
| `POST` | `/api/auth/register` | Public | Register a new Employee account |
| `POST` | `/api/auth/login` | Public | Login and receive JWT token |
| `GET` | `/api/auth/me` | Protected | Get logged-in user profile |
| `GET` | `/api/tickets/stats` | Protected | Role-aware dashboard statistics |
| `GET` | `/api/tickets` | Protected | List tickets (`?status=`, `?priority=`, `?category=`, `?search=`) |
| `POST` | `/api/tickets` | Protected | Create a new support ticket |
| `GET` | `/api/tickets/:id` | Owner / Admin | View single ticket details |
| `PUT` | `/api/tickets/:id` | Admin only | Update status, priority, or admin note |
| `DELETE` | `/api/tickets/:id` | Admin only | Delete a ticket |
