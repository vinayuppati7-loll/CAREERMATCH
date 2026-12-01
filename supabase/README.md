# CareerMatch Supabase Setup Guide

Follow these steps to connect CareerMatch to your Supabase backend:

## 1. Create a Supabase Project
1. Sign in at [https://supabase.com](https://supabase.com) and create a new project.
2. Wait for the PostgreSQL database to finish provisioning.

## 2. Run Database Schema & RLS Scripts
1. Open **SQL Editor** in your Supabase Dashboard.
2. Paste and run [`schema.sql`](./schema.sql).
3. Paste and run [`rls_policies.sql`](./rls_policies.sql).
   - This enables Row-Level Security (RLS) on `profiles`, `resumes`, `user_skills`, and `match_analyses`.
   - It also creates the private `resumes` Storage bucket (5 MB limit for `.pdf`, `.docx`, `.txt`) with per-user folder policies (`{user_id}/{resume_id}/{filename}`).

## 3. Configure Frontend Credentials
1. Open `js/config.js`.
2. Replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY` with your project's **Project URL** and **anon public key** from **Project Settings -> API**.
   - Never use the `service_role` key in frontend code.

## 4. Optional Auth Settings
- Under **Authentication -> Providers -> Email**, you can disable **Confirm email** during local development for instant sign-up/login testing, or keep it enabled for production.
- Under **Authentication -> URL Configuration**, add your local/deployed origin (e.g., `http://localhost:3000` or `http://127.0.0.1:5500`) to **Site URL** and **Redirect URLs**.

## 5. Run the App Locally
Serve the folder over HTTP (for example `python -m http.server 5500` or VS Code Live Server) and open it in your browser. Guest matching works immediately even without Supabase credentials.
