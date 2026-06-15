# Clinic Automation Deployment Guide

This guide walks you through deploying the **Clinic Automation** system to the cloud. The system consists of:
1. **Database:** PostgreSQL (Hosted on Neon or Render)
2. **Backend Server:** Node.js + Express + Prisma (Hosted on Render Web Service)
3. **Frontend Application:** React + TypeScript + Vite (Hosted on Vercel or Render Static Site)
4. **Telegram Bot:** Integrated into the Backend (Uses long-polling)

---

## Prerequisites
Before you start, make sure you have:
* A **GitHub** account.
* A **Render** account (for Backend + DB/Static Site) or a **Vercel** account (for Frontend).
* A **Telegram Bot Token** (created by chatting with [@BotFather](https://t.me/BotFather) on Telegram).
* The project files pushed to a **GitHub repository** (either public or private).

---

## Step 1: Push Project to GitHub
Both Render and Vercel build and deploy directly from GitHub. If you haven't already:

1. Initialize git in the root folder (if not done):
   ```bash
   git init
   ```
2. Create a repository on GitHub (e.g., `clinic-automation`).
3. Link your local project to GitHub and push:
   ```bash
   git add .
   git commit -m "Initial commit for deployment"
   git branch -M main
   git remote add origin https://github.com/yourusername/clinic-automation.git
   git push -u origin main
   ```

---

## Step 2: PostgreSQL Database (Supabase)
Your project is already configured to use a **Supabase PostgreSQL** database.

You do **not** need to set up a new database (like Neon or Render Postgres). You can reuse your existing connection string:

1. Open your `backend/.env` file.
2. Locate the `DATABASE_URL` value:
   ```env
   DATABASE_URL="postgresql://postgres.lnluuuvnrnukysfuovsu:ena.b9nBG%258Y%24%40S@aws-1-ap-southeast-1.pooler.supabase.com:5432/postgres"
   ```
3. Copy this URL. You will paste this exact string as the `DATABASE_URL` environment variable when deploying your backend to Render in **Step 3**.

---

## Step 3: Deploy the Backend (Render Web Service)
The backend is a Node.js Express server running on port `3000` (or dynamic `PORT`).

1. Log in to [Render Dashboard](https://dashboard.render.com/).
2. Click **New +** and select **Web Service**.
3. Connect your GitHub repository.
4. Configure the Web Service:
   * **Name:** `clinic-automation-backend`
   * **Region:** (Select the same region as your database).
   * **Branch:** `main` (or the branch you pushed to).
   * **Root Directory:** `backend` *(CRITICAL: This tells Render to only run actions inside the `backend` folder)*
   * **Runtime:** `Node`
   * **Build Command:**
     ```bash
     npm install --production=false && npm run build
     ```
     *(This installs dependencies, generates the Prisma client, pushes database tables to your Supabase cloud DB, and builds the TypeScript server)*
   * **Start Command:**
     ```bash
     npm start
     ```
     *(This runs the compiled file: `node dist/server.js`)*
5. Scroll down to **Environment Variables** and add the following keys:
   | Key | Value | Notes |
   | :--- | :--- | :--- |
   | `DATABASE_URL` | *Your PostgreSQL Connection String* | Obtained in Step 2. |
   | `JWT_SECRET` | *A long random secret string* | e.g. `c7a8b9...d0e1f2` |
   | `JWT_EXPIRES_IN` | `24h` | Token expiration time. |
   | `TELEGRAM_BOT_TOKEN` | *Your Telegram Token* | Obtained from @BotFather. |
   | `NODE_ENV` | `production` | Set to production. |
   | `PORT` | `3000` | Optional (Render injects this dynamically). |

6. Click **Create Web Service**. Render will start compiling and deploying your backend.
7. Once deployed, note down your Backend URL (e.g., `https://clinic-automation-backend.onrender.com`). You will need this for the frontend!

---

## Step 4: Seed the Database (Create Staff Accounts)
To log in to the admin panel, you need a staff account. The project has a script to seed admin users.

Since Render's Free Tier does not include terminal Shell access, you should run the seed script **locally from your computer's terminal**. Since your local `backend/.env` is configured with your Supabase database URL, it will write the seed data directly to your cloud database.

1. Open a terminal on your local computer.
2. Navigate to the `backend` directory.
3. Run the following command:
   ```bash
   npx ts-node src/seed.ts
   ```
4. This will create/update the default admin credentials inside your cloud database:
   * **Username:** `AgiProTn` | **Password:** `*Agilesh@2008`
   * **Username:** `Admin` | **Password:** `Admin@123`

---

## Step 5: Deploy the Frontend
The frontend is a React application built with Vite. We can host it on Vercel or Render.

### Option A: Vercel (Recommended - Faster Builds & Free SSL)
1. Go to [Vercel](https://vercel.com/) and log in.
2. Click **Add New** > **Project** and import your GitHub repository.
3. Configure the Project:
   * **Framework Preset:** `Vite`
   * **Root Directory:** `frontend` *(CRITICAL: Tells Vercel to work inside the `frontend` folder)*
   * **Build and Output Settings:** (Leave default: Build command is `npm run build`, Output directory is `dist`)
4. Expand **Environment Variables** and add:
   * **Key:** `VITE_API_URL`
   * **Value:** `https://your-backend-url.onrender.com` *(Make sure to remove the trailing slash, e.g. `/` at the end)*
5. Click **Deploy**. Vercel will compile the React app and deploy it instantly.
   *(Note: The project includes `frontend/vercel.json` which automatically rewrites direct URL requests and page refreshes to `index.html` to prevent 404 errors on routes like `/login` or `/appointments`).*

### Option B: Render Static Site
1. In the Render Dashboard, click **New +** and select **Static Site**.
2. Connect your GitHub repository.
3. Configure the Static Site:
   * **Name:** `clinic-automation-frontend`
   * **Root Directory:** `frontend`
   * **Build Command:** `npm run build`
   * **Publish Directory:** `dist`
4. Expand **Environment Variables** and add:
   * **Key:** `VITE_API_URL`
   * **Value:** `https://your-backend-url.onrender.com`
5. Click **Create Static Site**.

---

## Step 6: Keep the Telegram Bot Awake (Render Free Tier)
Because Render's free tier Web Services spin down (sleep) after 15 minutes of inactivity:
* If the backend sleeps, the Telegram bot will stop polling and won't respond immediately.
* When a user sends a message or hits the API, the backend wakes up (takes ~30-50 seconds), and the bot starts responding again.

### How to keep it awake for free:
You can use a free ping service like **UptimeRobot**, **Cron-job.org**, or **Better Stack** to hit your backend health endpoint (`https://your-backend-url.onrender.com/health`) every 10 minutes. This keeps your server awake 24/7!
