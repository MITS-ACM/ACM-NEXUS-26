# 🚀 Deployment Guide - INSIDRA

This guide explains how to host your Streamlit threat intelligence dashboard, **INSIDRA**, on various cloud platforms.

---

## 🟢 Option 1: Deploying on Render (Recommended for Production/Demos)

Render is an excellent, free-tier friendly platform to deploy Streamlit because it supports persistent web services (long-lived processes and WebSocket connections). You have two ways to deploy on Render:

### Method A: Native Python Deployment (Simplest)
1. **Push your code to GitHub.**
2. Go to the [Render Dashboard](https://dashboard.render.com/) and click **New > Web Service**.
3. Connect your GitHub repository.
4. Set the following configuration details:
   - **Name:** `insidra-dashboard` (or any custom name)
   - **Region:** Choose the region closest to you
   - **Branch:** `main` (or your active branch)
   - **Language:** `Python`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `streamlit run Insidra/dashboard.py`
5. Click **Deploy Web Service**. Render will automatically provision a VM, build your dependencies, and expose your dashboard.

### Method B: Docker Deployment (Most Robust)
We have added a `Dockerfile` and `docker-compose.yml` to the root of the repository so you can also deploy it as a container:
1. **Push your code to GitHub.**
2. On Render, click **New > Web Service** and connect your GitHub repository.
3. Set the following configuration details:
   - **Language:** `Docker`
   - *(Optional)* Set build arguments if needed, but Render will automatically build the `Dockerfile` at the root.
4. Click **Deploy Web Service**.

> [!NOTE]
> **Ephemeral Disk Alert:** Render's free tier has an ephemeral disk. The file `remediation_history.json` is modified dynamically by the remediation simulator. On service redeployments or container restarts, this history resets. For a persistent database in production, you should connect to a remote database (e.g., PostgreSQL).

---

## 🟡 Option 2: Deploying on Hugging Face Spaces (Great & Free Alternative)

Hugging Face Spaces is 100% free and natively supports Streamlit.
1. Create an account on [Hugging Face](https://huggingface.co/).
2. Create a new Space. Choose **Streamlit** as your SDK.
3. Clone your Space repo locally and copy all files from this project into it, or connect your GitHub repository using Hugging Face actions.
4. Ensure the entrypoint is configured as `Insidra/dashboard.py` in your Hugging Face space configuration metadata (`README.md` front-matter).

---

## 🔴 Option 3: Hosting on Vercel (Demo Workaround Only)

Vercel is designed for serverless functions, so running a long-lived process like Streamlit is a workaround.

1. Install the Vercel CLI and log in:
   ```bash
   npm install -g vercel
   vercel login
   ```
2. From the repository root, run:
   ```bash
   vercel --prod
   ```
3. Use the routing rules inside `vercel.json` and the serverless wrapper in `api/streamlit_server.py`. *Note: Vercel may terminate the process randomly due to execution timeout limits.*

---

## 🐳 Local Docker Testing
To test the Docker configuration locally before deploying, ensure you have Docker installed and run:
```bash
docker-compose up --build
```
Once built, open `http://localhost:8501` in your browser.
