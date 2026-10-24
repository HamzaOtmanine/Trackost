# Trackost

A web application for tracking and organizing financial activities.

## Technology Stack

### Frontend
- React
- Vite
- React Router
- Storybook

### Backend
- Node.js
- Express
- MySQL
- JWT authentication
- bcrypt password hashing

## Project Structure

```text
Trackost/
├── Client/
│   └── task-client/    # React frontend
├── Server/             # Express backend
├── .gitignore
├── AGENTS.md
└── README.md
```

## Prerequisites

- Node.js and npm
- MySQL Server
- Git

## Running the Project

### Backend

From the repository root:

```powershell
cd Server
npm install
Copy-Item .env.example .env
```

Configure `Server/.env` with your local MySQL connection details and a secure JWT secret. Ensure the database and required tables already exist.

Start the backend:

```powershell
npm run dev
```

### Frontend

Open another terminal from the repository root:

```powershell
cd Client/task-client
npm install
npm run dev
```

Vite prints the frontend's local URL in the terminal.

## Frontend Validation

From `Client/task-client/`:

```powershell
npm run lint
npm run build
```

## Environment Variables

See `Server/.env.example` for the backend configuration template.

Never commit real environment files, passwords, JWT secrets, or API keys.

## Database

The backend connects to MySQL through `Server/config/db.js`. Database schema setup must be documented separately once the actual schema is available.

Do not drop, reset, or overwrite the existing database during routine development.

## Testing

The backend currently has a placeholder test script. Do not treat it as a real test suite.

## Codex Instructions

See `AGENTS.md` for project-specific development instructions.

## License

No open-source license has been selected. All rights reserved by default.
