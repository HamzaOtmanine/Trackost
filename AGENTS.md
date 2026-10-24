# Trackost - Agent Instructions

## Project structure

- `Client/task-client/`: React frontend built with Vite.
- `Server/`: Express backend using ES modules.
- `Server/routes/`: API route definitions.
- `Server/controllers/`: Request handlers and business logic.
- `Server/middleware/`: Express middleware.
- `Server/config/`: Database configuration.

## Development rules

- Inspect existing code and related files before making changes.
- Preserve the existing frontend/backend separation and project structure.
- Follow the existing code style and naming conventions.
- Prefer focused changes over unrelated refactoring.
- Do not introduce dependencies unless they are needed.
- Do not modify package lockfiles manually.
- Do not commit `node_modules`, build output, logs, or real environment files.
- Never expose, print, commit, or hardcode credentials, JWT secrets, or private user data.
- Use environment variables for configuration and update `.env.example`
  when new environment variables are introduced.
- Never reset, drop, or overwrite the database as part of routine development.
- Preserve existing API behavior unless a requested change requires otherwise.
- Validate input and handle errors appropriately in backend changes.
- Do not claim a test passed unless it was actually run.

## Verification

- Frontend: run `npm run lint` and `npm run build`
  from `Client/task-client/` when applicable.
- Backend: run `npm start` from `Server/` when appropriate,
  with valid local environment variables and a reachable MySQL database.
- The backend currently has a placeholder test script, not a real test suite.
- Report verification results and any checks that could not be completed.

## Changes and communication

- Summarize important changes and files affected.
- Identify assumptions and configuration changes.
- Explain any database changes and provide migration instructions
  instead of silently modifying existing data.
