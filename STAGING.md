# Prolve Staging Site & Pipeline Configuration Guide

This guide details how to configure and maintain the staging environment for Prolve to ensure visual edits, Hinglish NLP classifications, and database mutations are tested in isolation before being pushed to the live production site.

---

## 🏗️ Release Pipeline Architecture

We use a Git branch-based deployment model on Vercel:

```mermaid
graph LR
  Feature["ag/feature-name (Local Dev Branch)"] -->|Pull Request| Staging["staging (Staging/Preview Site)"]
  Staging -->|Merge / Promote| Main["main (Production Live Site)"]
```

1. **Local Development:** Work on ephemeral feature branches (e.g. `ag/ux-refinement`).
2. **Staging:** Pushing/Merging into the `staging` branch triggers a Vercel deployment to the staging domain. Staging uses isolated staging database and spreadsheet backends.
3. **Production:** Merging the verified `staging` branch into `main` promotes the build to the live production site.

---

## ⚙️ Vercel Environment Variables Setup

To prevent test submissions and administrative actions from corrupting production analytics or database metrics, you must segment your environment variables in the Vercel Dashboard.

### Step-by-Step Configuration

1. Open your project on the **Vercel Dashboard**.
2. Go to **Settings** -> **Environment Variables**.
3. For each environment variable listed in [.env.staging.example](file:///.env.staging.example), configure them as follows:

| Environment Variable | Value Type / Source | Environment Selection |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_SUPABASE_URL` | Staging Supabase Project URL | **Preview** (uncheck Production/Development) |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Staging Supabase Anon Key | **Preview** (uncheck Production/Development) |
| `GOOGLE_SHEETS_SCRIPT_URL` | Staging Google Apps Script Web App URL | **Preview** (uncheck Production/Development) |
| `GOOGLE_SHEETS_API_KEY` | Staging Web App Secret Key | **Preview** (uncheck Production/Development) |
| `GOOGLE_SHEETS_CSV_URL` | Staging Sheet CSV Export URL (e.g. `https://docs.google.com/spreadsheets/d/1jU8goJe0iuos11cCKc4P7S0suj19F4dW-x1MLPuzOTk/export?format=csv`) | **Preview** (uncheck Production/Development) |
| `GEMINI_API_KEY` | Gemini API Key | **Preview** (uncheck Production/Development) |
| `NEXT_PUBLIC_SITE_URL` | Staging Domain URL (e.g., `https://prolve-git-staging-somebodyunknownms-8456s-projects.vercel.app`) | **Preview** (uncheck Production/Development) |

> [!IMPORTANT]
> - Ensure **Preview** is checked, and **Production** & **Development** are unchecked for the staging keys.
> - For production keys, ensure **Production** is checked, and **Preview** is unchecked.

---

## 🛢️ Backend Database & Service Isolation

### 1. Google Sheets Isolation
To ensure complaints submitted during staging tests do not appear on the production landing page or feed:
- Use the designated staging Google Sheet: [Prolve - Staging](https://docs.google.com/spreadsheets/d/1jU8goJe0iuos11cCKc4P7S0suj19F4dW-x1MLPuzOTk/edit?gid=0#gid=0).
- Open the staging spreadsheet, select **Extensions** -> **Apps Script**, and deploy it as a new Web App.
- Set the access to **Anyone** (just like the production app script).
- Paste the new execution URL into Vercel's `GOOGLE_SHEETS_SCRIPT_URL` variable restricted to the **Preview** environment.
- Export the staging spreadsheet as CSV by utilizing: `https://docs.google.com/spreadsheets/d/1jU8goJe0iuos11cCKc4P7S0suj19F4dW-x1MLPuzOTk/export?format=csv` in the Vercel `GOOGLE_SHEETS_CSV_URL` variable.

### 2. Supabase Staging Project
OAuth logins and upvote counts need an isolated auth store:
- Create a dedicated staging project in the Supabase Dashboard.
- Copy its project credentials (`SUPABASE_URL` and `SUPABASE_ANON_KEY`) and map them to the Vercel **Preview** variables.
- Run the SQL schema initialization scripts ([supabase_rls_v2.sql](file:///supabase_rls_v2.sql)) in your staging Supabase SQL Editor.

### 3. Google OAuth & Redirect URL Alignment
To prevent SSO Google login from bouncing:
- In your staging Supabase project, navigate to **Authentication** -> **URL Configuration**.
- Set **Site URL** to your staging domain (e.g., `https://prolve-git-staging-somebodyunknownms-8456s-projects.vercel.app`).
- Add the redirect path `https://prolve-git-staging-somebodyunknownms-8456s-projects.vercel.app/auth/callback` to the **Redirect URLs** list.
