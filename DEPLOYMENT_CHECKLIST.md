# CampusSync Deployment Checklist

Complete checklist for deploying CampusSync backend to production.

## 📋 Pre-Deployment Checklist

### Environment Setup
- [ ] Node.js 18+ installed
- [ ] MongoDB running (local or cloud)
- [ ] All dependencies installed (`npm install`)
- [ ] Environment variables configured (`.env`)
- [ ] Database seeded with initial data (`npm run seed`)
- [ ] Backend tested locally (`npm run dev`)

### Code Review
- [ ] All routes tested and working
- [ ] Error handling implemented
- [ ] Input validation on all endpoints
- [ ] Authentication working correctly
- [ ] Authorization roles configured
- [ ] Database indexes created
- [ ] No sensitive data in code
- [ ] Console.logs removed from production code
- [ ] Git repository clean (no `.env` committed)

### Security Checklist
- [ ] Strong JWT secret (32+ characters)
- [ ] Password hashing with bcrypt
- [ ] CORS properly configured
- [ ] SQL injection protection (using Mongoose)
- [ ] XSS protection
- [ ] Rate limiting considered
- [ ] HTTPS enforced in production
- [ ] Environment variables secured

## 🌐 Production Environment Variables

Create production `.env` file:

```env
NODE_ENV=production
PORT=5000

# Database (MongoDB Atlas recommended)
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/campussync?retryWrites=true&w=majority

# JWT (Generate strong secret)
JWT_SECRET=your_super_secure_secret_key_minimum_32_characters_long
JWT_EXPIRE=7d

# Frontend URL (your deployed app)
FRONTEND_URL=https://your-app-url.com

# Email (optional for now)
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-specific-password
```

## 🗄️ MongoDB Atlas Setup

### 1. Create MongoDB Atlas Account
- [ ] Sign up at [mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
- [ ] Create a new cluster (Free tier available)
- [ ] Wait for cluster to provision (5-10 minutes)

### 2. Configure Database Access
- [ ] Go to Database Access
- [ ] Add new database user
- [ ] Save username and password
- [ ] Grant "Read and write to any database" permission

### 3. Configure Network Access
- [ ] Go to Network Access
- [ ] Add IP Address
- [ ] Choose "Allow access from anywhere" (0.0.0.0/0) for initial setup
- [ ] Or add specific deployment platform IPs

### 4. Get Connection String
- [ ] Click "Connect" on your cluster
- [ ] Choose "Connect your application"
- [ ] Copy connection string
- [ ] Replace `<password>` with your database user password
- [ ] Replace `<dbname>` with `campussync`

Connection string format:
```
mongodb+srv://username:password@cluster.mongodb.net/campussync?retryWrites=true&w=majority
```

## 🚀 Deployment Options

### Option 1: Heroku

#### Setup
```bash
# Install Heroku CLI
npm install -g heroku

# Login
heroku login

# Create app
heroku create campussync-api

# Add MongoDB addon (optional, or use Atlas)
heroku addons:create mongolab:sandbox

# Set environment variables
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_secret_key
heroku config:set MONGODB_URI=your_mongodb_atlas_uri
heroku config:set FRONTEND_URL=https://your-frontend-url.com
```

#### Deploy
```bash
# Deploy backend
cd backend
git init
git add .
git commit -m "Initial commit"
heroku git:remote -a campussync-api
git push heroku main

# Seed database
heroku run npm run seed

# View logs
heroku logs --tail

# Open app
heroku open
```

#### Checklist
- [ ] App created on Heroku
- [ ] Environment variables set
- [ ] MongoDB connected
- [ ] Code deployed
- [ ] Database seeded
- [ ] Health check passes
- [ ] API endpoints tested

### Option 2: Railway

#### Setup
1. [ ] Go to [railway.app](https://railway.app)
2. [ ] Sign up with GitHub
3. [ ] Click "New Project"
4. [ ] Select "Deploy from GitHub repo"
5. [ ] Connect your repository
6. [ ] Select `backend` as root directory

#### Configuration
1. [ ] Go to Variables tab
2. [ ] Add environment variables:
   - `NODE_ENV=production`
   - `JWT_SECRET=your_secret`
   - `MONGODB_URI=your_mongodb_uri`
   - `FRONTEND_URL=your_frontend_url`
   - `PORT=5000`

3. [ ] Go to Settings
4. [ ] Set start command: `npm start`
5. [ ] Generate domain

#### Deploy
- [ ] Push code to GitHub
- [ ] Railway auto-deploys
- [ ] Check deployment logs
- [ ] Run seed command (use Railway terminal)
- [ ] Test API endpoints

### Option 3: Render

#### Setup
1. [ ] Go to [render.com](https://render.com)
2. [ ] Sign up and create new Web Service
3. [ ] Connect GitHub repository
4. [ ] Configure service:
   - **Name**: campussync-api
   - **Environment**: Node
   - **Build Command**: `cd backend && npm install`
   - **Start Command**: `cd backend && npm start`
   - **Plan**: Free

#### Environment Variables
Add in Render dashboard:
```
NODE_ENV=production
JWT_SECRET=your_secret_key
MONGODB_URI=your_mongodb_atlas_uri
FRONTEND_URL=https://your-app.com
PORT=10000
```

#### Deploy
- [ ] Click "Create Web Service"
- [ ] Wait for deployment
- [ ] Check logs for errors
- [ ] Access your API URL
- [ ] Test health endpoint

### Option 4: Digital Ocean App Platform

#### Setup
1. [ ] Sign up at [digitalocean.com](https://www.digitalocean.com)
2. [ ] Go to App Platform
3. [ ] Create new app from GitHub
4. [ ] Select repository and backend folder

#### Configuration
- [ ] Choose Node.js
- [ ] Set HTTP port: 5000
- [ ] Add environment variables
- [ ] Choose $5/month plan or free trial

#### Deploy
- [ ] Review and create
- [ ] Wait for build and deployment
- [ ] Access provided URL
- [ ] Test endpoints

## 🔗 Update Frontend with Production API

### 1. Update API URL

In `services/api.js`:
```javascript
// Development
// const API_URL = 'http://localhost:5000/api';

// Production
const API_URL = 'https://campussync-api.herokuapp.com/api';
// or
// const API_URL = 'https://your-app.up.railway.app/api';
// or
// const API_URL = 'https://campussync-api.onrender.com/api';
```

### 2. Build and Deploy Frontend

```bash
# For web deployment
npm run build:web

# Deploy to hosting (Netlify/Vercel/GitHub Pages)
# Or submit to App Store/Play Store
```

### 3. Update Backend CORS

In backend `.env`:
```env
FRONTEND_URL=https://your-deployed-frontend.com
```

## ✅ Post-Deployment Testing

### Backend Health Check
```bash
curl https://your-api-url.com/api/health
```

Expected response:
```json
{
  "status": "ok",
  "message": "CampusSync API is running",
  "timestamp": "2024-10-18T10:00:00.000Z"
}
```

### Authentication Test
```bash
curl -X POST https://your-api-url.com/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"prachi@mru.edu.in","password":"demo123"}'
```

### Protected Endpoint Test
```bash
curl https://your-api-url.com/api/bookings \
  -H "Authorization: Bearer YOUR_TOKEN"
```

### Test Checklist
- [ ] Health check passes
- [ ] Login works
- [ ] Signup works
- [ ] Protected routes require auth
- [ ] Can create bookings
- [ ] Can fetch rooms
- [ ] Can create tasks
- [ ] Notifications working
- [ ] Database persists data
- [ ] CORS allows frontend

## 📊 Monitoring

### Logs
```bash
# Heroku
heroku logs --tail

# Railway
# View in dashboard

# Render
# View in dashboard
```

### Uptime Monitoring
- [ ] Set up [UptimeRobot](https://uptimerobot.com)
- [ ] Monitor `/api/health` endpoint
- [ ] Get alerts on downtime

### Error Tracking (Optional)
- [ ] Set up [Sentry](https://sentry.io)
- [ ] Configure error reporting
- [ ] Monitor error rates

## 🔐 Security Hardening

### Production Security
- [ ] Use strong JWT secret (32+ chars)
- [ ] Enable HTTPS only
- [ ] Set secure cookie flags
- [ ] Add rate limiting (express-rate-limit)
- [ ] Add helmet.js for security headers
- [ ] Validate all inputs
- [ ] Sanitize user data
- [ ] Keep dependencies updated

### Environment Variables
- [ ] Never commit `.env` file
- [ ] Use platform environment variables
- [ ] Rotate secrets regularly
- [ ] Different secrets for prod/dev

## 📈 Performance Optimization

### Database
- [ ] Add indexes on queried fields
- [ ] Use connection pooling
- [ ] Implement caching (Redis)
- [ ] Optimize queries

### API
- [ ] Enable gzip compression
- [ ] Implement pagination
- [ ] Add response caching
- [ ] Optimize image delivery

## 🔄 CI/CD Setup (Optional)

### GitHub Actions
Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Deploy to Heroku
        uses: akhileshns/heroku-deploy@v3.12.12
        with:
          heroku_api_key: ${{secrets.HEROKU_API_KEY}}
          heroku_app_name: "campussync-api"
          heroku_email: "your-email@example.com"
```

## 📱 Mobile App Submission

### iOS App Store
- [ ] Join Apple Developer Program ($99/year)
- [ ] Create App Store Connect app
- [ ] Configure app bundle identifier
- [ ] Add app icons and screenshots
- [ ] Submit for review

### Google Play Store
- [ ] Create Google Play Developer account ($25 one-time)
- [ ] Generate signed APK/AAB
- [ ] Create store listing
- [ ] Add app icons and screenshots
- [ ] Submit for review

## 🎯 Launch Checklist

### Pre-Launch
- [ ] All features tested
- [ ] Backend deployed and stable
- [ ] Frontend deployed
- [ ] Database backed up
- [ ] Monitoring configured
- [ ] Error tracking set up
- [ ] Documentation complete

### Launch Day
- [ ] Monitor logs closely
- [ ] Watch for errors
- [ ] Check server performance
- [ ] Monitor database usage
- [ ] Be ready for quick fixes

### Post-Launch
- [ ] Gather user feedback
- [ ] Monitor performance metrics
- [ ] Fix critical bugs quickly
- [ ] Plan next features
- [ ] Regular backups

## 🆘 Troubleshooting

### Common Issues

**Database Connection Failed**
- Check MongoDB URI
- Verify network access whitelist
- Check database user permissions

**CORS Errors**
- Update FRONTEND_URL in backend
- Check allowed origins
- Verify request headers

**Deployment Failed**
- Check build logs
- Verify all dependencies
- Ensure start script correct
- Check Node version compatibility

**High Response Times**
- Check database performance
- Add indexes
- Implement caching
- Optimize queries

## 📞 Support Resources

- [MongoDB Atlas Docs](https://docs.atlas.mongodb.com/)
- [Heroku Node.js Guide](https://devcenter.heroku.com/articles/deploying-nodejs)
- [Railway Docs](https://docs.railway.app/)
- [Render Docs](https://render.com/docs)
- [Express Best Practices](https://expressjs.com/en/advanced/best-practice-performance.html)

---

## ✨ Success!

Once all items are checked:
- ✅ Backend is live
- ✅ Database is connected
- ✅ API is accessible
- ✅ Frontend can connect
- ✅ All features working
- ✅ Monitoring enabled
- ✅ Ready for users!

**Congratulations on deploying CampusSync! 🎉**
