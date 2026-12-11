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
git clone https://github.com/SayedZabiulla/smart-appointment-queue-system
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

## Code0 AI-Assisted Development

Code0 (VS Code Extension) was used to assist in improving and debugging the Smart Appointment and Queue Management System.

### Tasks Assisted by Code0

- Identified and helped debug errors in the existing code.
- Reviewed React components for code quality and readability.
- Identified duplicate and unnecessary code.
- Assisted with fixing React `useEffect` and automatic dashboard refresh issues.
- Reviewed API validation and error-handling logic.
- Helped identify potential security vulnerabilities.
- Reviewed MongoDB queries for possible performance improvements.
- Suggested improvements to frontend and backend code structure.
- Assisted with debugging API integration between React and Express.js.
- Recommended ways to improve application performance while preserving existing functionality.

**Note:** Code0 was used as a development assistant. Suggested changes were reviewed and tested during development.


## Future Improvements

- Email notifications.
- Advanced appointment scheduling.
- Improved queue analytics.
- Additional automated tests.

## Author

SAYED ZABIULLA
