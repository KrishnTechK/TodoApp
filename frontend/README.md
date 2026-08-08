# TaskFlow Frontend

Frontend for the existing FastAPI backend. **No backend changes are required.**

## Start

Run the existing backend on port 8001, then:

```bash
npm install
npm run dev
```

Open `http://localhost:5173`.

## Current backend-compatible flow

1. Admin logs in with **username + password** (the backend login schema uses username).
2. Admin sees Dashboard.
3. Navbar contains Dashboard, Todos, Add User, Change Password and Logout.
4. Admin opens Add User and calls the existing `/auth/admin/create-user`.
5. The new person opens Register and submits email + password + confirm password.
6. The existing backend sends the OTP.
7. The person verifies the OTP.
8. The existing backend returns a JWT.
9. Frontend stores the JWT and sends the person to `/dashboard`.
10. User opens Todos to view/create todos.
11. Logout removes the JWT and returns to Login.

## Important

The frontend does not pretend the backend supports email/password login. `/auth/login` still sends:

```json
{
  "username": "krhn",
  "password": "..."
}
```

This matches the existing backend.

Vite proxies `/api/*` to `http://127.0.0.1:8001`, so there is no need to change backend CORS settings.
