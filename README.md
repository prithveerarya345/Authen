# Login System

A full-stack authentication system built with Next.js 14, Prisma, and Tailwind CSS. It supports email/password registration and login, as well as Google OAuth sign-in. After authenticating, users are redirected to a protected dashboard.

---

## What the App Does

Users land on the root route (`/`) and are immediately redirected — to `/login` if they have no session, or `/dashboard` if they do. From the login page they can sign in with email and password or with their Google account. From the register page they can create a new account (also supporting Google sign-up). Once authenticated, a JWT is issued and stored in an `httpOnly` cookie that lasts 7 days. The dashboard is a protected page that shows the logged-in user's profile information and provides a sign-out button.

---

## Project Structure

```
src/
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   ├── globals.css
│   ├── login/
│   │   └── page.tsx
│   ├── register/
│   │   └── page.tsx
│   ├── dashboard/
│   │   └── page.tsx
│   └── api/
│       └── auth/
│           ├── login/route.ts
│           ├── register/route.ts
│           ├── logout/route.ts
│           ├── me/route.ts
│           └── google/route.ts
├── components/
│   ├── index.ts
│   ├── Button.tsx
│   ├── Input.tsx
│   ├── Card.tsx
│   ├── Alert.tsx
│   └── GoogleAuthProvider.tsx
└── lib/
    ├── auth.ts
    ├── db.ts
    └── useAuth.ts
```

---

## File-by-File Breakdown

### `src/app/layout.tsx`
The root layout that wraps every page in the app. Sets the HTML `<html>` and `<body>` tags, applies the global gray background, and wraps all children in `GoogleAuthProvider` so the Google OAuth context is available everywhere.

### `src/app/page.tsx`
The root route (`/`). Runs server-side, checks if a session cookie exists, and redirects to `/dashboard` for logged-in users or `/login` for guests. No UI is rendered here.

### `src/app/globals.css`
Global CSS file imported by the root layout. Sets up Tailwind CSS base styles.

### `src/app/login/page.tsx`
The login page (`/login`). A client component with a form for email and password, plus a Google Sign-In button. Calls `useAuth().login()` on form submit and `useAuth().googleLogin()` for Google. Displays inline error messages via `Alert` if credentials are wrong. Links to `/register` for new users.

### `src/app/register/page.tsx`
The registration page (`/register`). A client component with fields for name (optional), email, password, and confirm password. Validates that passwords match and are at least 6 characters before calling `useAuth().register()`. Also supports Google sign-up. Links to `/login` for existing users.

### `src/app/dashboard/page.tsx`
The protected dashboard page (`/dashboard`). Uses `useAuth()` to get the current user. If the user is not authenticated after loading, redirects to `/login`. Displays the user's name, email, and ID in cards. Includes a Sign Out button that calls `useAuth().logout()`.

---

### API Routes

#### `src/app/api/auth/login/route.ts` — `POST /api/auth/login`
Accepts `{ email, password }`. Looks up the user by email, rejects the request if the account was created via Google (no password stored), then uses `bcrypt` to verify the password. On success, creates a JWT and sets the `auth-token` cookie.

#### `src/app/api/auth/register/route.ts` — `POST /api/auth/register`
Accepts `{ email, password, name? }`. Validates that the email is not already registered and the password is at least 6 characters. Hashes the password with `bcrypt` (10 rounds) and creates a new user in the database. Creates a JWT and sets the cookie on success, logging the user in immediately.

#### `src/app/api/auth/google/route.ts` — `POST /api/auth/google`
Accepts `{ credential }`, which is the Google ID token returned by the Google OAuth button. Verifies the token with `google-auth-library`. If the user does not exist yet, creates one without a password. If they do exist but lack a `googleId`, links the Google account to their existing record. Creates a JWT and sets the cookie.

#### `src/app/api/auth/me/route.ts` — `GET /api/auth/me`
Reads the `auth-token` cookie and verifies it. Returns the decoded user payload (`id`, `email`, `name`) if valid, or a 401 if not. This is the endpoint the client calls on mount to check session status.

#### `src/app/api/auth/logout/route.ts` — `POST /api/auth/logout`
Deletes the `auth-token` cookie, ending the session. Returns a success message.

---

### Components

#### `src/components/index.ts`
Barrel file that re-exports `Button`, `Input`, `Card`, and `Alert` from a single import path (`@/components`).

#### `src/components/Button.tsx`
A reusable button with three variants: `primary` (blue), `secondary` (gray), and `danger` (red). Accepts an `isLoading` prop that disables the button and renders a spinning SVG icon with "Loading..." text. Built with `forwardRef` for ref-forwarding support.

#### `src/components/Input.tsx`
A reusable labeled input field. Generates an `id` from the `label` prop for accessibility. Accepts an `error` prop that turns the border red and renders an error message below the field. Built with `forwardRef`.

#### `src/components/Card.tsx`
A simple white rounded card with a drop shadow. Accepts an optional `title` prop rendered as a centered `<h2>`. Used to frame the login/register forms and the dashboard content panels.

#### `src/components/Alert.tsx`
A styled alert banner for four types: `success`, `error`, `warning`, and `info`. Each maps to a different Tailwind color scheme (green, red, yellow, blue). Used on the login and register pages to surface API errors.

#### `src/components/GoogleAuthProvider.tsx`
A client component that wraps children in `@react-oauth/google`'s `GoogleOAuthProvider`, passing in the `NEXT_PUBLIC_GOOGLE_CLIENT_ID` environment variable. Logs a warning if the client ID is missing. Placed in the root layout so all pages have access to the Google OAuth context.

---

### Library / Utilities

#### `src/lib/auth.ts`
Core server-side authentication utilities using the `jose` library:
- `createToken(user)` — signs a JWT with HS256, embedding the user payload, expiring in 7 days.
- `verifyToken(token)` — verifies a JWT and returns the user payload, or `null` if invalid/expired.
- `getCurrentUser()` — reads the `auth-token` cookie and calls `verifyToken`. Used in server components and API routes to get the logged-in user.
- `setAuthCookie(token)` — writes the JWT to an `httpOnly`, `SameSite=lax` cookie valid for 7 days. The cookie is only marked `Secure` in production.
- `removeAuthCookie()` — deletes the `auth-token` cookie.

#### `src/lib/db.ts`
Exports a singleton `PrismaClient` instance as `db`. In development, the instance is attached to `globalThis` to prevent creating a new database connection on every hot-reload. In production, a fresh instance is used per process.

#### `src/lib/useAuth.ts`
A client-side React hook that manages authentication state:
- On mount, calls `GET /api/auth/me` to restore an existing session.
- `login(email, password)` — posts to `/api/auth/login` and on success sets the user state and navigates to `/dashboard`.
- `register(email, password, name?)` — posts to `/api/auth/register`, then navigates to `/dashboard`.
- `googleLogin(credential)` — posts the Google ID token to `/api/auth/google`, then navigates to `/dashboard`.
- `logout()` — posts to `/api/auth/logout`, clears state, and navigates to `/login`.
- `clearError()` — clears the current error message (called on input change to dismiss stale errors).

Returns `{ user, isLoading, error, login, register, googleLogin, logout, clearError, refetch }`.

---

### Database Schema — `prisma/schema.prisma`

Uses SQLite (file-based, zero-setup) via Prisma. The database URL is read from the `DATABASE_URL` environment variable.

**`User` model:**

| Field          | Type      | Notes                                      |
|----------------|-----------|--------------------------------------------|
| `id`           | `String`  | CUID, primary key                          |
| `email`        | `String`  | Unique                                     |
| `password`     | `String?` | Nullable — absent for Google-only accounts |
| `name`         | `String?` | Optional display name                      |
| `authProvider` | `String`  | `"local"` or `"google"`, defaults to local |
| `googleId`     | `String?` | Unique Google subject ID for OAuth users   |
| `createdAt`    | `DateTime`| Set on creation                            |
| `updatedAt`    | `DateTime`| Auto-updated on every write                |

---

## Environment Variables

| Variable                      | Description                                      |
|-------------------------------|--------------------------------------------------|
| `DATABASE_URL`                | Path to the SQLite database file (e.g. `file:./dev.db`) |
| `JWT_SECRET`                  | Secret key for signing JWTs — keep this private  |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID`| Google OAuth client ID from Google Cloud Console |

---

## Getting Started

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env   # then fill in the values

# Push the database schema
npm run db:push

# Start the development server
npm run dev
```

The app will be available at `http://localhost:3000`.
