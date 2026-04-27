# S2 Creative Solutions Client Portal

A full-stack MERN (MongoDB, Express, React, Node.js) Project Management System tailored specifically for S2 Creative Solutions agency. This portal facilitates project tracking, client communication, billing, and file management with a sleek, dark-themed, animated UI.

## Features

- **Dual Admin System**: Pre-configured admin roles for Shashidhar Biradar & Samruddhi Katkar.
- **Client Management**: Create and manage client accounts with dedicated portal access.
- **Project Tracking**: Kanban/Timeline style project tracking with module and task breakdowns.
- **Real-time Messaging**: Socket.io integrated chat between clients and the admin team.
- **Invoicing & Billing**: Generate, send, and track invoices with simple itemized breakdown.
- **File Management**: Secure upload via Cloudinary (up to 10MB limits) for project assets.
- **Modern UI**: Fully responsive, glassmorphic dark theme using Tailwind CSS and Framer Motion.

## Technology Stack

### Backend
- **Node.js & Express**: Core server framework.
- **MongoDB & Mongoose**: Database and ODM.
- **Socket.io**: Real-time communication.
- **JWT & bcryptjs**: Authentication and security.
- **Multer & Cloudinary**: File upload handling.
- **Nodemailer**: Email notifications.

### Frontend
- **React (Vite)**: Frontend framework.
- **Tailwind CSS**: Utility-first styling with custom configurations.
- **Framer Motion**: UI animations and transitions.
- **React Router Dom**: Client-side routing.
- **Axios**: HTTP client with interceptors for token rotation.
- **Chart.js & Frappe Gantt**: Data visualization and timelines.
- **Lucide React**: Iconography.

## Local Setup & Development

### Prerequisites
- Node.js (v18+ recommended)
- MongoDB Atlas account (or local MongoDB instance)
- Cloudinary account for file storage
- A Gmail account with App Password enabled for Nodemailer

### 1. Clone & Install
```bash
git clone <repository-url>
cd S2creation

# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 2. Environment Configuration
Create a `.env` file in the `backend/` directory based on `backend/.env.example`.
Create a `.env` file in the `frontend/` directory based on `frontend/.env.example`.

### 3. Seed the Admins (One-time setup)
The system requires initial admin accounts to function. A temporary seed route is provided.
1. Start the backend server: `npm run dev` in the `/backend` folder.
2. Make a GET request (via browser or Postman) to: `http://localhost:5000/api/auth/seed`
3. You should see a success message indicating Shashidhar and Samruddhi's accounts were created.
4. **IMPORTANT: After seeding, comment out or remove the seed route in `backend/server.js` for security.**

### 4. Running the Application
Open two terminal windows:

Terminal 1 (Backend):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend):
```bash
cd frontend
npm run dev
```

The application will be accessible at `http://localhost:5173`.

## Deployment Guide

### Backend Deployment (Render)
1. Push your code to GitHub.
2. Create a new "Web Service" on [Render](https://render.com/).
3. Connect your repository.
4. Settings:
   - Root Directory: `backend`
   - Build Command: `npm install`
   - Start Command: `node server.js`
5. Add all Environment Variables from your `backend/.env` file. Ensure `CLIENT_URL` matches your deployed frontend URL.
6. Deploy.

### Frontend Deployment (Vercel)
1. Create a new Project on [Vercel](https://vercel.com/).
2. Import your GitHub repository.
3. Settings:
   - Root Directory: `frontend`
   - Framework Preset: `Vite`
   - Build Command: `npm run build`
   - Output Directory: `dist`
4. Add Environment Variables:
   - `VITE_API_URL`: Your deployed Render backend URL + `/api` (e.g., `https://your-backend.onrender.com/api`)
   - `VITE_SOCKET_URL`: Your deployed Render backend URL (e.g., `https://your-backend.onrender.com`)
5. Deploy.

---
*Developed for S2 Creative Solutions*
