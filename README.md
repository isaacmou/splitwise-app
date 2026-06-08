# TripSplit

Cross-platform trip expense splitter for **iOS** and **Android**. Create a trip, invite friends with a code, log who paid what, split costs equally, and see simplified settle-up balances.

Built with **Expo**, **TypeScript**, **Expo Router**, and **Supabase** (auth, Postgres, realtime).

## Features

- Email/password sign up and sign in
- Create trips with name and currency
- Invite members via shareable code or `tripsplit://join/CODE` deep link
- Add expenses with payer and equal split among selected members
- Live expense updates via Supabase Realtime
- Per-member balances and simplified “who owes whom” settlements

## Prerequisites

- [Node.js](https://nodejs.org/) 18+
- [Expo Go](https://expo.dev/go) on your phone (for quick testing), or EAS Build for standalone apps
- [Supabase](https://supabase.com/) free account

## Setup

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Open **SQL Editor** and run the full migration: [`supabase/migrations/001_initial.sql`](supabase/migrations/001_initial.sql).
3. In **Authentication → Providers → Email**, enable **Email** and turn off **Confirm email** so users can sign in immediately after sign up.
4. Copy **Project URL** and **anon public key** from **Settings → API**.

### 2. Environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```
EXPO_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
```

Never commit `.env` to git.

### 3. Install and run

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS).

If Supabase is not configured, the app shows a **Setup** screen with instructions.

## Building for stores

Install EAS CLI and log in:

```bash
npm install -g eas-cli
eas login
eas build:configure
```

Update `app.json` → `extra.eas.projectId` with your EAS project id after `eas init`.

```bash
# Android APK (internal testing)
eas build --profile preview --platform android

# Production
eas build --profile production --platform all
```

## Project structure

```
app/                 # Expo Router screens
components/          # UI and list items
contexts/            # Auth session
hooks/               # React Query data hooks
lib/                 # Supabase client, splits, balances
supabase/migrations/ # Database schema + RLS
types/               # TypeScript types
```

## Manual test checklist

1. User A signs up and creates a trip.
2. A shares invite code; User B joins from **Join** tab or deep link.
3. A adds “Dinner $120”, paid by A, split with all → each owes $40.
4. B adds “Taxi $30”, paid by B, split with A and B → verify balances screen.
5. B’s expense appears on A’s trip screen without refresh (realtime).

## Privacy

Trip data is stored in your Supabase project. Use RLS policies in the migration; keep the service role key secret and only ship the anon key in the app.

## License

See [LICENSE](LICENSE).
