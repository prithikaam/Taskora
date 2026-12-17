# Taskora

A task management platform for organizing work, assigning responsibilities, tracking deadlines, and monitoring productivity through role-based dashboards and workflows.

## Development

### Frontend

Install the frontend dependencies and start Vite:

```sh
npm install
npm run dev
```

Create a production build with:

```sh
npm run build
```

### Backend

The backend is a separate Express service using MongoDB Atlas through Mongoose.
It defines collections for workspaces, users, teams, projects, tasks, and
notifications. The demo seed command inserts the app's initial data without
overwriting records that already exist.

1. In MongoDB Atlas, create a database user and allow your development machine's IP
   address in Network Access.
2. From the repository root, install backend dependencies and create its local
   environment file:

   ```powershell
   cd backend
   npm install
   Copy-Item .env.example .env
   ```

3. Edit `backend/.env` and replace the `MONGODB_URI` placeholder with the Atlas
   connection string. URL-encode special characters in the database username or
   password. Set `JWT_SECRET` to a random secret of at least 32 characters (for
   example, generate one with
   `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`).
   Set `CLIENT_ORIGIN` to the origin serving the frontend (Vite defaults to
   `http://localhost:5173`).
4. Start the API:

   ```powershell
   npm run dev
   ```

   The server connects to MongoDB before listening. It exits with an explicit
   configuration or connection error if the URI is missing or Atlas is unreachable.
5. To initialize the core collections with the demo data, run this from `backend/`:

   ```powershell
   npm run db:seed
   ```

   Seeding is idempotent and only inserts records whose IDs are not already
   present; it does not delete or update existing data.
6. In another terminal, verify readiness:

   ```powershell
   Invoke-RestMethod http://localhost:5000/api/health
   ```

   A healthy response reports `"status": "ok"` and `"database": "connected"`.
   The health endpoint returns HTTP 503 when the database is disconnected.
7. Run the backend checks from `backend/`:

   ```powershell
   npm test
   ```

The root `.gitignore` and `backend/.gitignore` exclude `.env`; keep the real Atlas
URI only in that local file and never commit it. The API is not yet connected to
the React frontend for task, project, and other application data. JWT registration,
login, session validation, and logout are available at `/api/auth`; new accounts
are assigned the member role. The endpoints are `POST /api/auth/register`,
`POST /api/auth/login`, `GET /api/auth/me`, and `POST /api/auth/logout`. To enable
backend authentication while keeping the rest of the app on mock data, set these
values in the frontend `.env`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
VITE_USE_MOCK_AUTH=false
VITE_USE_MOCK_DATA=true
```

Seeded demo users are sample profiles only and do not have passwords. Register
with a new email address to create an account that can sign in.
