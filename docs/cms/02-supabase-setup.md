# Supabase setup (do this once)

Everything here happens in the Supabase dashboard (https://supabase.com/dashboard) and in one
local file. **Never paste keys into chat, commit them, or put the secret key on Vercel.**

## 1. Create the project
- New project → name e.g. `aadit-portfolio` → **Region: South Asia (Mumbai) `ap-south-1`**.
- Generate a strong database password and save it in your password manager.

## 2. Lock down sign-ups
Authentication → Sign In / Providers →
- **Email**: enabled, "Confirm email" on.
- **Allow new users to sign up: OFF.**
- Leave every other provider (Google, GitHub, phone…) disabled.

## 3. Create your admin account
Authentication → Users → **Add user → Create new user** → your email + a strong password →
tick **Auto Confirm User**. This is the only account that will be granted admin access
(the migration adds it to the `admins` table by email).

## 4. URL configuration
Authentication → URL Configuration
- Site URL: `https://aaditajay.vercel.app`
- Redirect URLs: `http://localhost:3000/**` and `https://aaditajay.vercel.app/**`
  (only used for password-reset emails).

## 5. Create `.env.local` in the project root
`.env.local` is already git-ignored. Values come from Project Settings → **API Keys**
(publishable + secret) and **Connect → Session pooler** (connection string).

```bash
NEXT_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...   # or the legacy "anon" key

# Local-only. Used by the migration/seed scripts on your machine, never by the website.
SUPABASE_SECRET_KEY=sb_secret_...                          # or the legacy "service_role" key
SUPABASE_DB_URL=postgresql://postgres.<ref>:<db-password>@aws-0-ap-south-1.pooler.supabase.com:5432/postgres
CMS_ADMIN_EMAIL=<the email from step 3>

# Where the public site reads content: "files" until cut-over, then "supabase".
CMS_SOURCE=files
```

`SUPABASE_DB_URL` lets the migration scripts create tables, policies and the storage bucket
and run the security tests automatically. Without it, the SQL files in `supabase/migrations/`
can be pasted into the SQL Editor by hand instead.

## 6. Later, at cut-over (Vercel → Project → Settings → Environment Variables)
Add **only**:
`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `CMS_SOURCE=supabase`.
The secret key and database URL stay on your machine.

## 7. Tell the agent it's ready
Just say "`.env.local` is in place". The scripts check that each variable exists without
printing its value.
