<div align="center">

<img src="https://capsule-render.vercel.app/api?type=waving&color=8b5cf6&height=200&section=header&text=Task%20Management%20System&fontSize=42&fontColor=ffffff&animation=fadeIn" width="100%" />

# 🚀 Task Management System

### Full-Stack Team Collaboration & Task Management Platform

<p>
A fast, responsive, and intuitive task management platform built for modern teams.
Organize projects, manage team members, assign tasks, and track progress with
secure role-based access control.
</p>

<p>
  <img src="https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" />
  <img src="https://img.shields.io/badge/Vite-B73BFE?style=for-the-badge&logo=vite&logoColor=FFD62E" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" />
</p>

<p>
  <img src="https://img.shields.io/badge/Node.js-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" />
  <img src="https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white" />
  <img src="https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white" />
</p>

<p>
  <img src="https://img.shields.io/badge/JWT-Authentication-black?style=flat-square&logo=jsonwebtokens" />
  <img src="https://img.shields.io/badge/Status-Active-success?style=flat-square" />
  <img src="https://img.shields.io/badge/Architecture-MERN-blueviolet?style=flat-square" />
</p>

</div>

---

## 📌 Overview

The **Task Management System** is a full-stack web application designed to simplify team collaboration and project management.

The platform allows teams to create projects, manage members, assign tasks, and monitor task progress through dedicated dashboards.

It implements **Role-Based Access Control (RBAC)** to provide different capabilities for **Admins** and **Members**, ensuring secure and organized team workflows.

### Core Workflow

```text
Create Account
      ↓
Login & Authenticate
      ↓
Role-Based Access
      ↓
Create / Join Projects
      ↓
Create & Assign Tasks
      ↓
Track Task Progress
      ↓
Complete Work
```

---

## ✨ Key Features

### 🎨 Modern & Responsive UI

A clean and intuitive interface designed for smooth task and project management.

* Responsive layout
* Interactive components
* Smooth workflow transitions
* Clean dashboard experience
* User-friendly forms and controls

### 🔐 Secure Authentication

Users can securely register and log in to the platform.

* User registration
* Secure login
* JWT-based authentication
* Protected API routes
* Role-based authorization

### 🛡️ Role-Based Access Control

The application provides different permissions for:

* 👑 **Admin**
* 👨‍💻 **Member**

The backend verifies user permissions before allowing access to protected resources.

### 📊 Dedicated Dashboards

Different users receive different dashboard experiences.

* **Admin Dashboard:** Project and team-level overview
* **Member Dashboard:** Personal tasks and progress tracking

### 📋 Task Management

Admins can manage the complete task lifecycle.

* Create tasks
* Assign tasks to team members
* Update task details
* Set task priority
* Track task status
* Delete tasks

### 🗂️ Project & Workspace Management

Organize team work into dedicated projects.

* Create projects
* View project details
* Add members
* Assign work within projects
* Track project activity

### 🔄 Task Status Tracking

Tasks can move through a simple workflow:

```text
📝 To Do
   ↓
⚡ In Progress
   ↓
✅ Completed
```

---

## 🏗️ System Architecture

```mermaid
graph LR

    subgraph Frontend["🖥️ Frontend — React + Vite"]
        UI[User Interface & Pages]
        Context[Authentication Context]
        Axios[Axios API Client]

        UI --> Context
        Context --> Axios
    end

    subgraph Backend["⚙️ Backend — Node.js + Express"]
        Router[Express Routes]
        Auth[JWT & RBAC Middleware]
        Controllers[Business Controllers]
        Mongoose[Mongoose ODM]

        Router --> Auth
        Auth --> Controllers
        Controllers --> Mongoose
    end

    subgraph Database["🗄️ Database — MongoDB"]
        MongoDB[(MongoDB)]
    end

    Axios -- "HTTP Requests + JWT" --> Router
    Mongoose --> MongoDB

    style Frontend fill:#1e293b,stroke:#8b5cf6,stroke-width:2px,color:#fff
    style Backend fill:#1e293b,stroke:#ec4899,stroke-width:2px,color:#fff
    style Database fill:#064e3b,stroke:#10b981,stroke-width:2px,color:#fff
```

---

## 🛡️ Role-Based Access Control

Security is built into the API layer.

The application controls both **frontend visibility** and **backend authorization** based on the authenticated user's role.

| Feature / Action                | 👑 Admin | 👨‍💻 Member |
| :------------------------------ | :------: | :----------: |
| **Create Projects**             |     ✅    |       ❌      |
| **Manage Projects**             |     ✅    |       ❌      |
| **Add Members to Projects**     |     ✅    |       ❌      |
| **Create Tasks**                |     ✅    |       ❌      |
| **Assign Tasks**                |     ✅    |       ❌      |
| **Delete Tasks**                |     ✅    |       ❌      |
| **Update Assigned Task Status** |     ✅    |       ✅      |
| **View Admin Dashboard**        |     ✅    |       ❌      |
| **View Personal Dashboard**     |     ❌    |       ✅      |
| **View Assigned Tasks**         |     ✅    |       ✅      |

---

## 🔄 User Journey

```mermaid
sequenceDiagram
    autonumber

    actor Admin
    actor Member

    participant Client as React Client
    participant Server as Express API
    participant DB as MongoDB

    Admin->>Client: Sign Up / Login
    Client->>Server: POST /api/auth/login
    Server->>DB: Verify User Credentials
    Server-->>Client: JWT Token + User Role

    Admin->>Client: Create New Project
    Client->>Server: POST /api/projects
    Server->>DB: Save Project
    Server-->>Client: Project Created

    Admin->>Client: Add Member to Project
    Client->>Server: POST /api/projects/:id/members
    Server->>DB: Update Project Members

    Admin->>Client: Create & Assign Task
    Client->>Server: POST /api/tasks
    Server->>DB: Create Task

    Member->>Client: Login
    Client->>Server: GET /api/tasks/my-tasks
    Server->>DB: Fetch Assigned Tasks
    Server-->>Client: Return Task Data

    Member->>Client: Update Task Status
    Client->>Server: PUT /api/tasks/:id
    Server->>DB: Update Task Status
    Server-->>Client: Updated Successfully
```

---

## 📂 Project Structure

```text
Task-Management-System/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── App.jsx
│   │
│   ├── public/
│   ├── package.json
│   └── vite.config.js
│
├── server/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── config/
│   ├── server.js
│   └── package.json
│
└── README.md
```

---

## ⚙️ Technology Stack

### Frontend

| Technology      | Purpose             |
| --------------- | ------------------- |
| ⚛️ React        | User interface      |
| ⚡ Vite          | Frontend build tool |
| 🎨 Tailwind CSS | Styling             |
| 🔗 Axios        | API communication   |
| ⚙️ Context API  | State management    |

### Backend

| Technology    | Purpose             |
| ------------- | ------------------- |
| 🟢 Node.js    | Runtime environment |
| 🚂 Express.js | REST API framework  |
| 🔐 JWT        | Authentication      |
| 🔒 Middleware | Authorization       |
| 🍃 MongoDB    | Database            |
| 🦫 Mongoose   | MongoDB ODM         |

---

# 🚀 Quick Start Guide

Getting started is simple.

## 🛠️ 1. Clone the Repository

```bash
git clone <your-repository-url>
cd Task-Management-System
```

---

## ⚙️ 2. Start the Backend Server

Open a terminal and navigate to the `server` directory.

```bash
cd server
npm install
npm run dev
```

### Environment Variables

Create a `.env` file inside the `server` directory:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/task-management
JWT_SECRET=your_jwt_secret_key
```

> ⚠️ Never commit your `.env` file or production credentials to GitHub.

The backend server will run on:

```text
http://localhost:5000
```

---

## 🖥️ 3. Start the Frontend Application

Open a **new terminal window** and navigate to the `client` directory.

```bash
cd client
npm install
npm run dev
```

Vite will start the application locally.

```text
http://localhost:5173
```

Open the URL in your browser. 🚀

---

# 🔌 API Reference

## 🔐 Authentication

### Register User

```http
POST /api/auth/signup
```

Creates a new user account.

### Login User

```http
POST /api/auth/login
```

Authenticates the user and returns a JWT token.

---

## 🗂️ Projects

### Get Projects

```http
GET /api/projects
```

Returns all projects accessible to the authenticated user.

### Create Project

```http
POST /api/projects
```

Creates a new project.

👑 **Admin Access Required**

### Get Project Details

```http
GET /api/projects/:id
```

Returns details for a specific project.

### Add Member to Project

```http
POST /api/projects/:id/members
```

Adds a team member to a project.

👑 **Admin Access Required**

---

## 📋 Tasks

### Get Tasks

```http
GET /api/tasks
```

Returns available tasks.

Tasks can optionally be filtered by project.

### Create Task

```http
POST /api/tasks
```

Creates and assigns a new task.

👑 **Admin Access Required**

### Update Task

```http
PUT /api/tasks/:id
```

Updates task details such as:

* Status
* Priority
* Description

### Delete Task

```http
DELETE /api/tasks/:id
```

Deletes a task.

👑 **Admin Access Required**

---

## 📊 Dashboard

### Admin Dashboard

```http
GET /api/dashboard/admin
```

Provides a global overview of:

* Projects
* Tasks
* Team activity
* Task progress

👑 **Admin Access Required**

### Member Dashboard

```http
GET /api/dashboard/member
```

Provides a personal overview of:

* Assigned tasks
* Task progress
* Completed work
* Pending work

👨‍💻 **Member Access**

---

# 🔐 Authentication Flow

```mermaid
flowchart TD

    A[User Login]
    B[Send Credentials]
    C[Server Verification]
    D{Credentials Valid?}
    E[Generate JWT]
    F[Return JWT + User Role]
    G[Store Authentication State]
    H[Access Protected Routes]
    I[Access Denied]

    A --> B
    B --> C
    C --> D

    D -->|Yes| E
    E --> F
    F --> G
    G --> H

    D -->|No| I

    style E fill:#064e3b,stroke:#10b981,color:#fff
    style H fill:#172554,stroke:#6366f1,color:#fff
    style I fill:#7f1d1d,stroke:#ef4444,color:#fff
```

---

# 🚢 Deployment

## ⚙️ Backend Deployment

The backend can be deployed to platforms such as:

* Railway
* Render

### Recommended Configuration

```text
Root Directory: /server
Build Command: npm install
Start Command: npm start
```

### Required Environment Variables

```env
MONGO_URI=your_production_mongodb_connection_string
JWT_SECRET=your_secure_production_secret
PORT=5000
```

For production, it is recommended to use **MongoDB Atlas** instead of a local MongoDB instance.

---

## 🖥️ Frontend Deployment

The frontend can be deployed to:

* Vercel
* Netlify

### Recommended Configuration

```text
Root Directory: /client
Build Command: npm run build
Output Directory: dist
```

### Environment Variable

```env
VITE_API_URL=https://your-backend-api-url.com
```

Make sure the frontend environment variable points to your deployed backend API.

---

# 🎯 Future Improvements

Potential improvements for the platform include:

* 📧 Email notifications
* 🔔 Real-time task updates
* 💬 Team comments and discussions
* 📎 File attachments
* 📅 Due date reminders
* 📊 Advanced analytics
* 🔍 Task search and filtering
* 🏷️ Labels and tags
* 🌙 Dark mode
* 📱 Improved mobile experience
* 🔄 Real-time collaboration with Socket.IO
* 🐳 Docker containerization
* ☁️ CI/CD pipeline integration

---

# 🤝 Contributing

Contributions are welcome!

To contribute:

```bash
# Fork the repository

# Create a feature branch
git checkout -b feature/amazing-feature

# Make your changes

# Commit your changes
git commit -m "Add amazing feature"

# Push to GitHub
git push origin feature/amazing-feature
```

Then open a **Pull Request**. 🚀

---

# 📜 License

This project is available for educational, learning, and development purposes.

---

<div align="center">

## 🚀 Organize Better. Collaborate Faster. Get Things Done.

<br>

Built with ❤️ using **React, Node.js, Express, and MongoDB**

<br>

<img src="https://capsule-render.vercel.app/api?type=waving&color=8b5cf6&height=120&section=footer" width="100%" />

</div>
