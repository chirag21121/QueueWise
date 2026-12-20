# QueueWise – Smart Queue Management Platform

## 1. Project Overview

QueueWise is a MERN-stack Smart Queue Management Platform designed to simplify queue management for businesses and customers.

It allows administrators to create and manage queues while customers can join queues digitally, receive tokens and track their queue status.

## 2. Problem Statement

Traditional queue systems require customers to wait physically without knowing their position or when their turn will arrive. QueueWise provides a digital alternative that makes queue management easier and more organised.

## 3. Main Features

### Customer
- Register and log in.
- View available active queues.
- Join a queue and receive a token.
- View personal tokens and their status.

### Admin
- Register and log in.
- Create and manage queues.
- View queue information.
- Call the next waiting token.
- Manage token status.

## 4. Technology Stack

| Technology | Purpose |
|---|---|
| React.js | Frontend interface |
| Tailwind CSS | UI styling |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modelling |
| JWT | Authentication |
| bcryptjs | Password hashing |
| Axios | API communication |

## 5. System Architecture

The React frontend communicates with the Express backend through REST APIs. The backend uses Mongoose to interact with MongoDB Atlas.

The application has three main database models:

- **User:** Stores customer and admin account information.
- **Queue:** Stores queue details and current queue status.
- **Token:** Stores customer tokens and their statuses.

## 6. Project Structure

```text
QueueWise/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
├── .gitignore
└── README.md
```

## 7. Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB Atlas account
- Git

### Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd QueueWise
```

### Backend setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` and configure the MongoDB connection string and JWT secret.

Start the backend:

```bash
npm run dev
```

### Frontend setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL displayed by Vite, normally `http://localhost:5173`.

## 8. Application Workflow

1. Users register and log in.
2. Admin creates a queue.
3. Customers view available queues.
4. Customers join a queue and receive a token.
5. Admin calls the next waiting token.
6. Customers can view their token status.

## 9. Future Improvements

- Real-time queue updates.
- Estimated waiting time.
- Notifications for customers.
- Enhanced reporting and analytics.

## 10. Conclusion

QueueWise demonstrates how the MERN stack can be used to develop a practical digital queue management system. It provides a simple interface for customers and administrators while using MongoDB Atlas for persistent data storage.