# Deployment Guide

This guide covers deploying both frontend and backend to production.

## Prerequisites
- Node.js v18+
- MongoDB Atlas account (or local MongoDB)
- GitHub account
- Deployment platform account (Render, Railway, Vercel, or similar)

## Option 1: Render (Recommended for Full Stack)

### Deploy Backend to Render

1. Go to [render.com](https://render.com)
2. Connect your GitHub repository
3. Create a new "Web Service"
4. Configure:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**:
     ```
     PORT=5000
     MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/restaurant_reservation
     JWT_SECRET=your_secret_key_here
     ```
5. Deploy

### Deploy Frontend to Vercel or Render

**Option A: Vercel (Recommended for Frontend)**
1. Go to [vercel.com](https://vercel.com)
2. Import your GitHub repo
3. Select `frontend` as root directory
4. Add environment variable:
   ```
   VITE_API_URL=https://your-backend-url.render.com/api
   ```
5. Deploy

**Option B: Render Web Service**
1. Same as backend but select `frontend` folder
2. Build Command: `npm run build && npm install -g serve`
3. Start Command: `serve -s dist -l 3000`
4. Add env variable for API URL

## Option 2: Railway.app

1. Go to [railway.app](https://railway.app)
2. Create new project from GitHub
3. Add MongoDB service
4. Deploy backend and frontend separately
5. Set environment variables for each service

## Post-Deployment Steps

1. Test your deployed app:
   - Visit frontend URL
   - Try logging in with credentials
   - Create a test reservation

2. Verify API is accessible:
   ```bash
   curl https://your-backend-url/api/health
   ```

3. Check database connectivity in production

## Environment Variables for Production

### Backend (.env)
```
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster0.mongodb.net/restaurant_reservation
JWT_SECRET=a-very-secure-random-string-change-this
NODE_ENV=production
```

### Frontend (.env.production)
```
VITE_API_URL=https://your-deployed-backend-url/api
```

## Monitoring & Troubleshooting

### Check logs:
- Render: Dashboard → Logs
- Railway: Deployments → Logs
- Vercel: Deployments → View Output

### Common Issues:

**"Cannot POST /api/auth/login"**
- Frontend API URL is incorrect
- Backend not deployed or running
- Check VITE_API_URL in frontend

**"MongoDB connection failed"**
- Check MONGO_URI is correct
- Verify IP whitelist in MongoDB Atlas
- Ensure credentials are URL-encoded

**CORS errors**
- Verify backend CORS configuration
- Frontend URL should match allowed origins

## Performance Optimization

For production:
1. Enable gzip compression in Node.js
2. Use CDN for static assets
3. Enable database indexing
4. Monitor response times

## Security Checklist

- [ ] Change JWT_SECRET to a strong random value
- [ ] Enable HTTPS (auto on Render/Railway/Vercel)
- [ ] Set MONGO_URI with strong password
- [ ] Enable MongoDB IP whitelist
- [ ] Remove debug logs from production
- [ ] Enable CORS only for your frontend domain
- [ ] Rotate credentials regularly

## Rollback

If deployment fails:
1. Render: Revert to previous deploy
2. Railway: Switch to previous deployment
3. Vercel: Redeploy from previous commit
