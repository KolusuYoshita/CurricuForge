# CurricuForge – Authentication System Setup

## What Was Implemented

### Backend
- **Email verification** – token sent on register, 24-hour expiry, verified before login is allowed
- **Google OAuth** – ID token verified via Google's `tokeninfo` endpoint (no extra library needed)
- **Extended User model** – `provider`, `googleId`, `avatar`, `isEmailVerified`, `emailVerificationToken/Expires`
- **New API routes** – `POST /api/auth/google`, `GET /api/auth/verify-email`, `POST /api/auth/resend-verification`
- **Auth middleware** – blocks unverified local accounts from protected routes (HTTP 403)

### Frontend
- **LoginPage** – Google GSI button + unverified email wall with resend option
- **RegisterPage** – Google GSI button + "check your inbox" screen after email signup
- **VerifyEmailPage** – `/verify-email?token=...` processes the token, auto-redirects to dashboard
- **AuthContext** – `loginWithGoogle()`, `resendVerification()` added; `register()` now returns `{ requiresVerification, email }`
- **ProtectedRoute** – redirects unverified local accounts back to login

---

## Step 1 – Google OAuth Setup

1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a project (or select existing)
3. Navigate to **APIs & Services → Credentials**
4. Click **Create Credentials → OAuth 2.0 Client IDs**
5. Application type: **Web application**
6. Authorized JavaScript origins:
   ```
   http://localhost:5173
   ```
7. Authorized redirect URIs: *(leave empty — we use popup/One-Tap, not redirect)*
8. Copy the **Client ID**

> The Client Secret is stored in the backend `.env` but is not used directly — the frontend sends the Google ID token and the backend verifies it via `https://oauth2.googleapis.com/tokeninfo`.

---

## Step 2 – Email (Gmail SMTP) Setup

1. Go to your Google Account → **Security → 2-Step Verification** (enable it)
2. Go to **Security → App Passwords**
3. Create an app password for "Mail"
4. Use that 16-char password as `EMAIL_PASS`

```env
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your.gmail@gmail.com
EMAIL_PASS=xxxx xxxx xxxx xxxx
```

---

## Step 3 – Environment Variables

### `backend/.env`
```env
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
EMAIL_USER=your.gmail@gmail.com
EMAIL_PASS=your_app_password
FRONTEND_URL=http://localhost:5173
```

### `frontend/.env`
```env
VITE_API_URL=http://localhost:5000/api
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
```

---

## Step 4 – Start the App

```bash
# Backend
cd backend
npm install
npm run dev

# Frontend
cd frontend
npm install
npm run dev
```

---

## Authentication Flow Diagrams

### Email/Password Registration
```
User fills form → POST /api/auth/register
→ User created (isEmailVerified: false)
→ Verification email sent
→ Frontend shows "Check your inbox" screen
→ User clicks email link → GET /api/auth/verify-email?token=xxx
→ Token validated → isEmailVerified: true
→ JWT issued → redirect to /dashboard
```

### Email/Password Login
```
User submits login → POST /api/auth/login
→ Password check
→ isEmailVerified check (403 if false → frontend shows resend screen)
→ JWT + refresh token issued
→ redirect to /dashboard
```

### Google Sign-In
```
User clicks Google button → Google One-Tap popup
→ Google ID token sent to frontend callback
→ POST /api/auth/google { credential }
→ Backend verifies token via tokeninfo endpoint
→ Find or create user (isEmailVerified: true, provider: 'google')
→ JWT issued → redirect to /dashboard
```

---

## Testing Checklist

### Email/Password Auth
- [ ] Register with a real email → receive verification email
- [ ] Try to login before verifying → see "verify your email" wall
- [ ] Click "Resend" → receive new email
- [ ] Click verification link → auto-redirected to dashboard
- [ ] Login with correct credentials after verification → success
- [ ] Login with wrong password → "Invalid email or password"
- [ ] Register with duplicate email → "Email already registered"
- [ ] Register with weak password → Zod validation errors shown

### Google Auth
- [ ] Click "Continue with Google" on Login page → Google popup opens
- [ ] Complete Google sign-in → redirected to dashboard
- [ ] Click "Sign up with Google" on Register page → same flow
- [ ] Sign in with Google on an existing local account → accounts merged, login works
- [ ] Cancel Google popup → no error toast (Google handles it silently)

### Session Management
- [ ] Refresh page while logged in → stay logged in
- [ ] Token expiry → auto-refreshed via refresh token
- [ ] Logout → tokens cleared, redirected to landing
- [ ] Access `/dashboard` without being logged in → redirected to `/login`
- [ ] Access `/dashboard` with unverified account → redirected to `/login` with toast

### Protected Routes
- [ ] All routes under `ProtectedRoute` reject unauthenticated requests
- [ ] Admin route `/admin` rejects `educator` role users
- [ ] API returns 401/403 for missing/invalid tokens

### Password Reset
- [ ] Request reset with valid email → receive reset email
- [ ] Request reset with unknown email → same generic response (no enumeration)
- [ ] Use expired token → "Invalid or expired reset token"

---

## Database Schema (Updated User Document)

```json
{
  "_id": "ObjectId",
  "fullName": "string",
  "email": "string (unique, lowercase)",
  "passwordHash": "string (bcrypt, select: false)",
  "provider": "'local' | 'google'",
  "googleId": "string (sparse index)",
  "avatar": "string (URL)",
  "isEmailVerified": "boolean (default: false)",
  "emailVerificationToken": "string (sha256 hash, select: false)",
  "emailVerificationExpires": "Date (select: false)",
  "role": "'admin' | 'educator'",
  "refreshToken": "string (select: false)",
  "passwordResetToken": "string (select: false)",
  "passwordResetExpires": "Date (select: false)",
  "lastLogin": "Date",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

---

## Security Notes

- Passwords hashed with bcrypt (12 rounds)
- Verification and reset tokens are SHA-256 hashed before storage
- Google ID tokens verified server-side via Google's tokeninfo API
- Unverified accounts blocked at both middleware level (backend) and route level (frontend)
- JWTs expire in 15 minutes; refresh tokens in 7 days
- Rate limiting applied to all `/api/` routes
