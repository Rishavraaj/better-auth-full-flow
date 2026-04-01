# BetterAuth App

A full-featured Next.js authentication app powered by [Better Auth](https://better-auth.com), Prisma, and PostgreSQL.

## Features

- **Email & Password** — Sign up, sign in, email verification, password reset
- **OAuth** — GitHub and Google sign-in
- **Two-Factor Auth** — TOTP authenticator app + backup codes
- **Organizations** — Multi-tenant teams with roles and invitations
- **Session Management** — View and revoke active sessions
- **Admin Panel** — Manage users, roles, ban/unban
- **Multi-Session** — Track sessions across devices
- **Rate Limiting** — Built-in brute-force protection

## Setup

### 1. Install dependencies

```bash
bun install
```

### 2. Configure environment variables

Copy `.env` and fill in your values:

```env
DATABASE_URL="postgresql://postgres:password@localhost:5432/better_auth_db"
BETTER_AUTH_SECRET="your-32-char-secret"   # openssl rand -base64 32
BETTER_AUTH_URL="http://localhost:3000"

# Optional OAuth
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
GOOGLE_CLIENT_ID=""
GOOGLE_CLIENT_SECRET=""
```

### 3. Run database migrations

```bash
bunx prisma migrate dev --name init
```

### 4. Start the dev server

```bash
bun dev
```

Open [http://localhost:3000](http://localhost:3000).

## OAuth Setup

- **GitHub**: [github.com/settings/applications/new](https://github.com/settings/applications/new) — callback: `http://localhost:3000/api/auth/callback/github`
- **Google**: [console.cloud.google.com](https://console.cloud.google.com) — callback: `http://localhost:3000/api/auth/callback/google`

## Project Structure

```
src/
├── app/
│   ├── (auth)/          # Sign-in, sign-up, forgot/reset password, 2FA
│   ├── dashboard/       # Protected pages (profile, security, orgs, sessions, admin)
│   ├── api/auth/        # Better Auth route handler
│   └── page.tsx         # Landing page
├── components/
│   ├── ui/              # Input, Button, Card, Alert
│   └── sidebar.tsx      # Dashboard navigation
└── lib/
    ├── auth.ts          # Better Auth server config
    ├── auth-client.ts   # Better Auth client config
    └── utils.ts         # cn() utility
```
