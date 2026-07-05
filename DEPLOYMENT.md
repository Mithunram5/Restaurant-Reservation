# Deployment Guide — Tavola

Deploy the frontend to **Vercel** and the backend to **Render**.

## Prerequisites

- GitHub repository with this project
- [MongoDB Atlas](https://www.mongodb.com/atlas) cluster
- [Render](https://render.com) account
- [Vercel](https://vercel.com) account

---

## 1. Deploy Backend (Render)

### Option A: Blueprint (render.yaml)

1. Push this repo to GitHub
2. In Render → **New** → **Blueprint**
3. Connect the repo — Render reads `render.yaml`
4. Set **MONGO_URI** and **FRONTEND_URL** when prompted

### Option B: Manual Web Service

1. Render → **New** → **Web Service**
2. Connect GitHub repo
3. Settings:
   - **Root Directory:** `backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Health Check Path:** `/api/health`

4. Environment variables:

| Variable | Value |
|----------|-------|
| `PORT` | `5000` |
| `MONGO_URI` | Your MongoDB Atlas connection string |
| `JWT_SECRET` | Long random string |
| `FRONTEND_URL` | Your Vercel URL (set after step 2) |
| `NODE_ENV` | `production` |

5. Deploy and copy your service URL, e.g. `https://tavola-api.onrender.com`

---

## 2. Deploy Frontend (Vercel)

1. Vercel → **Add New Project** → import GitHub repo
2. Settings:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`

3. Environment variable:

| Variable | Value |
|----------|-------|
| `VITE_API_URL` | `https://YOUR-RENDER-URL.onrender.com/api` |

4. Deploy and copy your Vercel URL, e.g. `https://tavola.vercel.app`

---

## 3. Connect Frontend ↔ Backend

1. In **Render**, update `FRONTEND_URL` to your Vercel domain
2. Redeploy backend if needed
3. Test:
   - Visit Vercel URL → sign in with demo credentials
   - Create a test reservation
   - Open admin dashboard → verify tables and reports

---

## 4. Verify API

```bash
curl https://YOUR-RENDER-URL.onrender.com/api/health
```

Expected:
```json
{"status":"ok","database":"connected","timestamp":"..."}
```

---

## Environment Reference

### Backend (`backend/.env`)
```
PORT=5000
MONGO_URI=mongodb+srv://...
JWT_SECRET=your-secret
FRONTEND_URL=https://your-app.vercel.app
```

### Frontend (`frontend/.env.production`)
```
VITE_API_URL=https://your-backend.onrender.com/api
```

---

## Troubleshooting

| Issue | Fix |
|-------|-----|
| CORS errors | Set `FRONTEND_URL` on Render to exact Vercel domain |
| API 401 | Check `JWT_SECRET` is set on Render |
| Empty data | Confirm `MONGO_URI` points to a valid Atlas database |
| Render cold start | Free tier sleeps after inactivity — first request may be slow |

---

## Local Production Build Test

```bash
cd frontend
VITE_API_URL=http://localhost:5000/api npm run build
npm run preview
```
