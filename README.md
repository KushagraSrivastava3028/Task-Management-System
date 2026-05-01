# TaskFlow

## Description
TaskFlow is a production-grade, SaaS-style team task management application designed to streamline project workflows and team collaboration. It exists to provide teams with a clean, intuitive, Notion-like interface to organize tasks, track project progress in real-time, and manage member permissions efficiently.

## Features
- **Role-Based Access Control (RBAC):** Distinct permissions for 'Admin' and 'Member' roles (e.g., Admins can delete tasks and edit all task fields; Members have restricted editing rights).
- **Interactive Kanban Board:** Drag-and-drop task management utilizing `@hello-pangea/dnd` for a seamless user experience.
- **Real-Time Synchronization:** Live updates across all connected clients using WebSockets (`socket.io`), ensuring the entire team sees task changes instantly.
- **Robust Authentication:** Secure JWT-based authentication with HTTP-only cookies and refresh tokens.
- **Dynamic Dashboard:** Interactive statistics and progress tracking for team productivity.

## Tech Stack
### Frontend
- **Framework:** React 19 (via Vite)
- **Styling:** Vanilla CSS (custom design system)
- **Routing:** React Router v7
- **State Management & API:** Context API, Axios
- **Drag & Drop:** `@hello-pangea/dnd`
- **Icons:** `lucide-react`
- **Real-Time:** `socket.io-client`

### Backend
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB (with Mongoose ORM)
- **Authentication:** JSON Web Tokens (`jsonwebtoken`), `bcryptjs`
- **Real-Time:** `socket.io`

## Project Structure
```text
TaskFlow/
│
├── client/                 # Frontend React Application (Vite)
│   ├── public/             # Static assets
│   ├── src/                # React source code
│   │   ├── components/     # Reusable UI components (Modals, Kanban Board)
│   │   ├── context/        # React Context (AuthContext)
│   │   ├── pages/          # Page views (Dashboard, MyTasks, Team)
│   │   └── index.css       # Global Vanilla CSS styling
│   └── package.json        # Frontend dependencies
│
├── server/                 # Backend Node.js/Express Application
│   ├── config/             # DB configuration
│   ├── controllers/        # Request handlers (auth, tasks, etc.)
│   ├── middleware/         # Custom middlewares (auth protection)
│   ├── models/             # Mongoose database schemas
│   ├── routes/             # Express API routes
│   ├── server.js           # Entry point & Socket.io setup
│   └── package.json        # Backend dependencies
│
└── README.md               # Project documentation
```

## Installation
Follow these steps to run the project locally on your machine.

**1. Clone the repository**
```bash
git clone <your-repo-url>
cd "Task Manager"
```

**2. Install Backend Dependencies**
```bash
cd server
npm install
```

**3. Install Frontend Dependencies**
```bash
cd ../client
npm install
```

**4. Start the Application**
You need to start both the frontend and backend servers.

*Terminal 1 (Backend):*
```bash
cd server
npm run dev
```

*Terminal 2 (Frontend):*
```bash
cd client
npm run dev
```

## Environment Variables
Create a `.env` file in the `server` directory and add the following required configurations:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/taskmanager
JWT_SECRET=your_super_secret_jwt_key
NODE_ENV=development
```

## Usage
- **Registration/Login:** Create a new account to enter the workspace.
- **Dashboard:** View high-level statistics of all projects and task completion rates.
- **My Tasks:** Access the Kanban board. Admins can create new tasks, assign them to team members, set due dates and priorities.
- **Drag and Drop:** Move tasks between 'Todo', 'In Progress', 'In Review', and 'Done' columns. 
- **Role Limits:** Members can view their assigned tasks, update titles and descriptions, but cannot delete tasks or change critical details like status, priority, or assignee.
- **Team:** View team members and their roles.

## API Endpoints
Here are the key API routes available in the backend:

**Authentication**
- `POST /api/users` - Register a new user
- `POST /api/users/auth` - Authenticate user & get token
- `POST /api/users/logout` - Logout user & clear cookie
- `POST /api/users/refresh` - Refresh access token

**Tasks**
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create a new task
- `PATCH /api/tasks/:id/status` - Update an existing task
- `DELETE /api/tasks/:id` - Delete a task (Admin only)

**Users**
- `GET /api/users` - Get list of users

## Deployment
- **Frontend:** Recommended to host on **Vercel** or **Netlify**. Ensure build settings point to the `dist/` directory using the `npm run build` command.
- **Backend:** Recommended to host on **Render** or **Railway**. Make sure to set up the environment variables in the hosting provider's dashboard and whitelist the deployed frontend URL in the backend CORS configuration.

## Screenshots (Optional)
*(Add your visual proof here, e.g., screenshots of the Kanban board, Dashboard, and Edit Modals)*
`![Kanban Board Demo](./path/to/image.png)`

## Author
Kushagra Srivastava

## License
This project is licensed under the MIT License - feel free to use and modify the code for your own projects.
