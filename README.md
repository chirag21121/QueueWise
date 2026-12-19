# QueueWise – Smart Queue Management Platform

A MERN stack application for managing queues efficiently.

## Tech Stack

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MongoDB + Mongoose

## Project Structure

```
QueueWise/
├── frontend/       # React + Vite app
├── backend/        # Express API server
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Node.js >= 18
- MongoDB (local or Atlas)

### Backend

```bash
cd backend
cp .env.example .env   # fill in your values
npm install
npm run dev
```

Server runs at `http://localhost:5000`  
Health check: `GET /api/health`

### Frontend

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

App runs at `http://localhost:5173`

## Environment Variables

See `backend/.env.example` and `frontend/.env.example`.
