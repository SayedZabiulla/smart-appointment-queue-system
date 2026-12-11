# Smart Appointment and Queue Management System

A MERN stack web application that helps customers book appointments and track their queue status while allowing administrators to manage services, appointments, and queues.

## Features

### Customer
- User registration and login.
- View available services.
- Book appointments.
- View appointment status.
- Cancel eligible appointments.
- Track queue number and position.

### Admin
- Admin authentication.
- Manage services.
- View and manage appointments.
- Confirm or reject appointments.
- Call the next customer.
- Complete or skip queue entries.

## Technologies Used

- MongoDB
- Express.js
- React.js
- Node.js
- JavaScript
- Axios
- JWT Authentication

## Project Architecture

- `client/` – React frontend.
- `server/` – Node.js and Express backend.
- MongoDB – Database storage.

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd smart-appointment-queue-system
```

### 2. Install backend dependencies

```bash
cd server
npm install
```

Create a `.env` file using `.env.example` and configure your database connection and JWT secret.

### 3. Start the backend

```bash
npm run dev
```

### 4. Install frontend dependencies

Open another terminal:

```bash
cd client
npm install
```

Create the frontend `.env` file using `.env.example`.

### 5. Start the frontend

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Screenshots

Add screenshots of:
- Home page
- Login page
- Customer dashboard
- Admin dashboard
- Queue management

## Testing

Major workflows tested include:
- Registration and login.
- Appointment booking and cancellation.
- Appointment confirmation and rejection.
- Queue assignment and tracking.
- Admin queue management.
- Input validation and error handling.

## AI Development Tool Usage – Code0

Document 3–5 actual development activities:

1. **[Task name]**
   - How Code0 helped:
   - What I independently verified:
   - Final outcome:

2. **[Task name]**
   - How Code0 helped:
   - What I independently verified:
   - Final outcome:

3. **[Task name]**
   - How Code0 helped:
   - What I independently verified:
   - Final outcome:


## Future Improvements

- Email notifications.
- Advanced appointment scheduling.
- Improved queue analytics.
- Additional automated tests.

## Author

SAYED ZABIULLA
