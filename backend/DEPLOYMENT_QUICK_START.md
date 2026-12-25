# 🚀 Quick Deploy Backend to Vercel

## 1️⃣ Get MongoDB Atlas (5 minutes)

1. Go to https://www.mongodb.com/cloud/atlas
2. Sign up → Create free cluster
3. Create database user (username + password)
4. Click "Connect" → "Connect your application"
5. Copy connection string:
   ```
   mongodb+srv://username:password@cluster.xxxxx.mongodb.net/campussync
   ```
6. Network Access → Add IP → Allow from anywhere (0.0.0.0/0)

## 2️⃣ Deploy to Vercel (3 minutes)

1. Go to https://vercel.com/new
2. Import GitHub repo: `PrachiGautam24/CampusSync`
3. **Root Directory:** Click Edit → Select `backend`
4. Add Environment Variables:
   ```
   MONGODB_URI = your-mongodb-atlas-connection-string
   JWT_SECRET = mru-campussync-secret-2024
   NODE_ENV = production
   ```
5. Click "Deploy" → Wait 2 minutes
6. Copy your backend URL: `https://campussync-backend-xxx.vercel.app`

## 3️⃣ Test Backend

Visit: `https://your-backend-url.vercel.app/api/health`

Should see: `{"status": "OK", "message": "Server is running"}`

## 4️⃣ Update Frontend

In `CampusSync/services/api.js`:
```javascript
const API_URL = 'https://your-backend-url.vercel.app/api';
```

## 5️⃣ Seed Database

Option 1: MongoDB Compass
- Download MongoDB Compass
- Connect with Atlas URL
- Import data manually

Option 2: Run seed locally
```bash
cd backend
# Update .env with Atlas URL
npm run seed
```

## ✅ Done!

Your backend is now live at: `https://your-backend-url.vercel.app/api`

Test login: `POST /api/auth/login` with:
```json
{
  "email": "prachi@mru.edu.in",
  "password": "demo123"
}
```
