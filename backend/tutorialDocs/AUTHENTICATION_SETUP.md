# Frontend Authentication — Phase 1

## What Was Done

We integrated the Next.js frontend with the backend authentication system. This includes connecting the login and registration forms to the backend API, implementing authentication state management, protecting dashboard routes, and adding route protection middleware.

---

## 1. Axios API Integration

### Centralized Axios Instance

**File:** `frontend/lib/api.ts`

A single Axios instance is configured with:
- Base URL from `NEXT_PUBLIC_API_URL` environment variable
- `withCredentials: true` to send/receive cookies (for HttpOnly JWT storage)
- Request and response interceptors for consistent error handling

### Environment Variable

**File:** `frontend/.env.local`

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

---

## 2. Authentication State Management

### Auth Context

**File:** `frontend/lib/auth-context.tsx`

A React Context provider (`AuthProvider`) manages authentication state across the entire application:

| State | Purpose |
|-------|---------|
| `user` | Authenticated user information (id, name, email, role, companyId) |
| `company` | Company information (id, name, email) |
| `isAuthenticated` | Whether the user is logged in |
| `isLoading` | Whether authentication state is being loaded |

### Functions

| Function | Purpose |
|----------|---------|
| `login(email, password)` | Sends login request to backend, stores session |
| `register(companyName, adminName, adminEmail, password)` | Registers new company + admin user |
| `logout()` | Clears session and redirects to login |

### Session Persistence

Authentication state is restored on page refresh by calling `GET /api/auth/me`, which validates the HttpOnly cookie on the server and returns the user data if the session is still valid.

### Security

**No JWT tokens are stored in localStorage.** The backend sets the JWT as an HttpOnly, Secure, SameSite cookie, which is automatically sent with each request by the browser. This protects against XSS attacks.

---

## 3. Registration Integration

**File:** `frontend/app/auth/register/page.tsx`

The existing registration form is connected to `POST /api/auth/register`:

| Field | Backend Field |
|-------|--------------|
| Company Name | `companyName` |
| Your Full Name | `adminName` |
| Work Email | `adminEmail` |
| Password | `password` |

### Features:
- Zod validation (password strength, email format, password match)
- Loading state on submit button
- Backend error display (duplicate email, validation errors)
- On success: redirects to `/dashboard`

### Security:
- Company email domain check (blocks personal email domains)
- Password strength indicator (requires 8+ chars, uppercase, lowercase, number, symbol)

---

## 4. Login Integration

**File:** `frontend/app/auth/login/page.tsx`

The existing login form is connected to `POST /api/auth/login`:

| Field | Backend Field |
|-------|--------------|
| Work Email | `email` |
| Password | `password` |

### Features:
- Loading state on submit button
- Invalid credential error display
- On success: redirects to `/dashboard`

---

## 5. Protected Dashboard

### Route Protection

**File:** `frontend/middleware.ts`

Next.js middleware protects routes by checking for the `token` cookie:

| Route Pattern | Behavior |
|--------------|----------|
| `/dashboard/*` | Redirects unauthenticated users to `/auth/login` |
| `/tickets/*` | Redirects unauthenticated users to `/auth/login` |
| `/customers/*` | Redirects unauthenticated users to `/auth/login` |
| `/team/*` | Redirects unauthenticated users to `/auth/login` |
| `/settings/*` | Redirects unauthenticated users to `/auth/login` |
| `/auth/*` | Redirects authenticated users to `/dashboard` |

### Dashboard Layout

**File:** `frontend/app/dashboard/_layout.tsx`

The dashboard layout now receives user information from the AuthContext and displays the authenticated user's name and company.

---

## 6. Logout

### Backend Endpoint

**File:** `backend/src/modules/auth/auth.controller.ts`

`POST /api/auth/logout` clears the HttpOnly cookie and returns success.

### Frontend Logout

Calls the logout endpoint, then clears local state and redirects to `/auth/login`.

---

## Backend Changes Required

### `backend/src/app.ts`
- Added CORS configuration with `credentials: true` and `origin` from `CORS_ORIGIN` env var

### `backend/src/modules/auth/auth.controller.ts`
- Added `cookieOptions` with `httpOnly: true`, `secure` (production), `sameSite: "lax"`, `maxAge: 7 days`
- Registration and login now set the JWT as an HttpOnly cookie
- Added `logout` controller that clears the cookie

### `backend/src/modules/auth/auth.routes.ts`
- Added `POST /auth/logout` route with `authenticate` middleware

### `backend/.env`
- Added `CORS_ORIGIN=http://localhost:3000`

---

## 7. Testing Checklist

| Test | Expected Result |
|------|----------------|
| Register new company | Redirects to `/dashboard`, sets cookie |
| Register with existing email | Shows "Email already registered" error |
| Login with valid credentials | Redirects to `/dashboard`, sets cookie |
| Login with wrong password | Shows "Invalid email or password" error |
| Login with non-existent email | Shows "Invalid email or password" error |
| Page refresh while authenticated | Session restored, stays on dashboard |
| Direct dashboard access without auth | Redirects to `/auth/login` |
| Direct login page access while authenticated | Redirects to `/dashboard` |
| Logout | Clears cookie, redirects to `/auth/login` |

---

## 8. Files Created or Modified

### Frontend — New Files:
| File | Purpose |
|------|---------|
| `frontend/lib/api.ts` | Centralized Axios instance with error handling |
| `frontend/lib/auth-context.tsx` | Authentication state management (Context + hooks) |
| `frontend/middleware.ts` | Next.js route protection middleware |

### Frontend — Modified Files:
| File | Change |
|------|--------|
| `frontend/app/auth/login/page.tsx` | Connected to `POST /api/auth/login` with loading state and error display |
| `frontend/app/auth/register/page.tsx` | Connected to `POST /api/auth/register` with loading state and error display |
| `frontend/app/layout.tsx` | Wrapped with `AuthProvider` |
| `frontend/.env.local` | Added `NEXT_PUBLIC_API_URL` |

### Backend — Modified Files:
| File | Change |
|------|--------|
| `backend/src/app.ts` | Added CORS with credentials support |
| `backend/src/modules/auth/auth.controller.ts` | Added cookie handling, logout endpoint |
| `backend/src/modules/auth/auth.routes.ts` | Added logout route |
| `backend/.env` | Added `CORS_ORIGIN` |

### Documentation:
| File | Purpose |
|------|---------|
| `backend/tutorialDocs/AUTHENTICATION_SETUP.md` | Simple explanation of authentication system |

---

## 9. Security Summary

| Security Measure | Implementation |
|-----------------|---------------|
| Password hashing | bcrypt with 10 salt rounds (backend) |
| JWT storage | HttpOnly cookie (not localStorage) |
| Cookie flags | `httpOnly`, `sameSite: lax`, `secure` (production) |
| CORS | Configured with `credentials: true` and specific origin |
| Route protection | Next.js middleware checks cookie on every protected route |
| Session restoration | `GET /api/auth/me` validates cookie on page load |
| JWT secret | Stored in backend `.env`, never exposed to frontend |

---

## 10. Summary

The frontend authentication integration is complete:

- ✅ Axios instance configured with backend URL and credentials
- ✅ Registration form connected to backend API
- ✅ Login form connected to backend API
- ✅ Auth context manages session state across the app
- ✅ HttpOnly cookie-based JWT storage (no localStorage)
- ✅ Protected routes redirect unauthenticated users to login
- ✅ Authenticated users redirected from login/register pages
- ✅ Logout clears session and redirects to login
- ✅ TypeScript compiles with zero errors
- ✅ All backend API tests pass

The frontend authentication system is ready for use. The next phase can build customer and ticket management features on top of this authentication foundation.
