# Learning Tracker

Add the topics you are learning, break each into steps, and tick steps off. Each topic shows its progress and status. Sign in with Google; data lives in Supabase; the site is published on GitHub Pages.

## One-time setup

You need a Google account, a GitHub account, and a free Supabase account.

### 1. Supabase project

1. Sign up at [supabase.com](https://supabase.com) and create a new project on the free plan.
2. Open **SQL Editor → New query**, paste the contents of [`supabase/migrations/001_topics_steps.sql`](supabase/migrations/001_topics_steps.sql), and run it. This creates the tables and the rules that let each account see only its own data.
3. Open **Project Settings → API** and note the **Project URL** and the **anon public** key.

### 2. Google sign-in

1. In the [Google Cloud console](https://console.cloud.google.com/apis/credentials), create an **OAuth client ID** of type **Web application**.
2. Under **Authorized redirect URIs**, add `https://<your-project-ref>.supabase.co/auth/v1/callback`.
3. In Supabase, open **Authentication → Sign In / Providers → Google**, turn it on, and paste the client ID and client secret.

### 3. GitHub repository and Pages

1. Create a GitHub repository and push this project to it (`master` branch). GitHub Pages on a free plan needs a public repository.
2. In the repository, open **Settings → Secrets and variables → Actions → Variables** and add:
   - `VITE_SUPABASE_URL` — the Project URL
   - `VITE_SUPABASE_ANON_KEY` — the anon public key (it is public by design; the database rules protect the data)
3. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
4. Push to `master` (or run the **Deploy to GitHub Pages** workflow by hand). The site appears at `https://<your-user>.github.io/<repo>/`.

### 4. Allow the site to sign in

In Supabase, open **Authentication → URL Configuration**:
- **Site URL:** `https://<your-user>.github.io/<repo>/`
- **Redirect URLs:** add the same address, plus `http://localhost:5173/` for local development.

## Local development

```sh
cp .env.example .env.local   # then fill in the two values
npm install
npm run dev                  # http://localhost:5173/
npm test                     # unit and screen tests
npm run build                # type-check and production build
```
