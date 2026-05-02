# Team Task Manager

A full-stack team task manager with JWT authentication, role-based access control, project membership, task tracking, overdue views, and a live React dashboard.

## Features

- Email/password signup and login with 7-day JWT sessions.
- Global roles: `admin` and `member`.
- Project ownership and project-level member roles.
- Admin project creation, member management, task creation, and deletion.
- Member access to assigned tasks and project tasks where they are a member.
- Dashboard cards for total, completed, in-progress, and overdue tasks.
- Responsive React UI with protected routes, status controls, loading states, and toast notifications.
- Railway-ready backend and frontend service configuration.

## Tech Stack

- Backend: Node.js, Express.js, PostgreSQL, Sequelize, JWT, bcrypt, express-validator, cors, helmet, dotenv.
- Frontend: React, Vite, React Router v6, Axios, Tailwind CSS, React Context, react-hot-toast.
- Deployment: Railway services with PostgreSQL plugin.

## Local Setup

1. Clone the repository.
2. Create backend and frontend env files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

3. Update `backend/.env` with your PostgreSQL `DATABASE_URL` and `JWT_SECRET`.
4. Install dependencies:

```bash
cd backend
npm install

cd ../frontend
npm install
```

5. Run both services in separate terminals:

```bash
cd backend
npm run dev
```

```bash
cd frontend
npm run dev
```

The frontend runs at `http://localhost:5173`; the API runs at `http://localhost:5000`.

For production schema setup, run migrations before starting the API:

```bash
cd backend
npm run migrate
```

## API Documentation

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| POST | `/api/auth/signup` | Public | Register user with name, email, password, role. |
| POST | `/api/auth/login` | Public | Login and receive JWT token. |
| GET | `/api/auth/me` | Authenticated | Get current user. |
| GET | `/api/projects` | Authenticated | List projects visible to current user. |
| POST | `/api/projects` | Admin | Create a project. |
| GET | `/api/projects/:id` | Project access | Get project details, members, and tasks. |
| PUT | `/api/projects/:id` | Admin, owner, project admin | Update project. |
| DELETE | `/api/projects/:id` | Admin, owner, project admin | Delete project. |
| POST | `/api/projects/:id/members` | Admin, owner, project admin | Add or update a project member. |
| DELETE | `/api/projects/:id/members/:userId` | Admin, owner, project admin | Remove a project member. |
| GET | `/api/tasks?projectId=` | Authenticated | List visible tasks, optionally by project. |
| POST | `/api/tasks` | Admin | Create a task. |
| GET | `/api/tasks/:id` | Task access | Get task detail. |
| PUT | `/api/tasks/:id` | Admin or assignee | Update task; assignees can update status only. |
| DELETE | `/api/tasks/:id` | Admin | Delete task. |
| GET | `/api/tasks/my-tasks` | Authenticated | List tasks assigned to current user. |
| GET | `/api/tasks/overdue` | Authenticated | List overdue visible tasks. |
| GET | `/api/users` | Authenticated | List users for assigning tasks and members. |

## Railway Deployment

1. Create a Railway project and add the PostgreSQL plugin.
2. Create a backend service with root directory `/backend`.
3. Set backend variables:

```bash
PORT=5000
DATABASE_URL=${{Postgres.DATABASE_URL}}
JWT_SECRET=your_long_random_secret
NODE_ENV=production
FRONTEND_URL=https://your-frontend.railway.app
```

4. Backend start command: `npm run migrate && node server.js`.
5. Create a frontend service with root directory `/frontend`.
6. Set frontend variables:

```bash
VITE_API_URL=https://your-backend.railway.app/api
```

7. Frontend build command: `npm run build`.
8. Frontend start command: `npx vite preview --host 0.0.0.0 --port $PORT`.

In development, the backend runs `sequelize.sync({ alter: true })`. In production, Railway runs the included migration script before starting the API.

## Live URL And Demo

- Live URL: _add after Railway deployment_
- Demo video: _add after recording_

## Screenshots

Add screenshots after the first successful deployment:

- Login
- Dashboard
- Projects
- Project detail Kanban
- My Tasks
