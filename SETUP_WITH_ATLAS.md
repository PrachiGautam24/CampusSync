# CampusSync Setup with MongoDB Atlas

Your backend is now configured to use MongoDB Atlas cloud database! 🎉

## ✅ Database Configuration

**Database:** MongoDB Atlas  
**Cluster:** cluster0.t0xayxw.mongodb.net  
**Database Name:** campussync  
**Status:** ✅ Configured in `.env` file

## 🚀 Quick Start (3 Steps)

### Step 1: Install Dependencies

```bash
cd backend
npm install
```

### Step 2: Test Database Connection

```bash
npm run test-db
```

You should see:
```
✅ Successfully connected to MongoDB Atlas!
📊 Database: campussync
🌐 Host: cluster0.t0xayxw.mongodb.net
```

**If connection fails:**
1. Check if your IP address is whitelisted in MongoDB Atlas
2. Go to: [MongoDB Atlas Dashboard](https://cloud.mongodb.com)
3. Navigate to: Network Access → Add IP Address
4. Add your current IP or use `0.0.0.0/0` (allow from anywhere) for testing

### Step 3: Seed Database with Sample Data

```bash
npm run seed
```

This will create:
- ✅ 3 test users
- ✅ 6 rooms
- ✅ 3 activities
- ✅ 3 tasks
- ✅ 5 notifications

### Step 4: Start the Server

```bash
npm run dev
```

Server will start at: `http://localhost:5000`

## 🧪 Test Your Backend

### 1. Health Check
```bash
curl http://localhost:5000/api/health
```

**Expected Response:**
```json
{
  "status": "ok",
  "message": "CampusSync API is running",
  "timestamp": "2024-10-18T10:00:00.000Z"
}
```

### 2. Login Test
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"prachi@mru.edu.in\",\"password\":\"demo123\"}"
```

**Expected Response:**
```json
{
  "success": true,
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "...",
    "name": "Prachi Gautam",
    "email": "prachi@mru.edu.in",
    "role": "student"
  }
}
```

**Copy the token from response!** You'll need it for authenticated requests.

### 3. Test Protected Endpoint (Get Bookings)

Replace `YOUR_TOKEN_HERE` with the token from login:

```bash
curl http://localhost:5000/api/bookings \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

## 🔑 Test Accounts

After running `npm run seed`, you can login with:

| Email | Password | Role |
|-------|----------|------|
| prachi@mru.edu.in | demo123 | Student |
| rajesh@mru.edu.in | teacher123 | Teacher |
| amit@mru.edu.in | student123 | Student |

## 🌐 MongoDB Atlas Dashboard

Access your database:
1. Go to: https://cloud.mongodb.com
2. Login with your credentials
3. Click on your cluster: **cluster0**
4. Click **Browse Collections** to see your data

You should see these collections:
- `users` - User accounts
- `rooms` - Available rooms
- `bookings` - Room bookings
- `activities` - Events and workshops
- `tasks` - Help hub tasks
- `notifications` - User notifications
- `lostitems` - Lost and found items

## 📱 Connect Frontend

### For Development (Local Testing)

In your frontend `services/api.js`:

```javascript
// If testing on web browser
const API_URL = 'http://localhost:5000/api';

// If testing on physical device (replace with your computer's IP)
const API_URL = 'http://192.168.1.100:5000/api';
```

**Find your IP:**
```bash
# On macOS/Linux
ifconfig | grep "inet "

# On Windows
ipconfig
```

### For Production

Deploy your backend to:
- **Heroku**: Free tier available
- **Railway**: Free tier with GitHub integration
- **Render**: Free tier for web services
- **Vercel**: Serverless deployment

Then update API_URL to your deployed backend URL.

## 🛠️ Useful Commands

```bash
# Start development server (auto-reload on changes)
npm run dev

# Start production server
npm start

# Test database connection
npm run test-db

# Seed database with fresh data
npm run seed

# Check if server is running
curl http://localhost:5000/api/health
```

## 📊 Monitor Your Database

### View Data in MongoDB Atlas
1. Login to MongoDB Atlas
2. Click **Browse Collections**
3. See all your data in real-time

### Check Database Size
- Go to **Metrics** tab in Atlas
- Monitor storage, connections, and operations

## 🐛 Troubleshooting

### "MongoServerError: bad auth"
**Problem:** Incorrect username or password

**Solution:**
1. Go to MongoDB Atlas → Database Access
2. Verify username: `bhavikaahuja495_db_user`
3. Reset password if needed
4. Update `.env` file with new password

### "Connection timeout"
**Problem:** IP address not whitelisted

**Solution:**
1. Go to MongoDB Atlas → Network Access
2. Click **Add IP Address**
3. Click **Allow Access from Anywhere** (0.0.0.0/0)
4. Or add your specific IP address

### "Database connection refused"
**Problem:** Internet connectivity or firewall

**Solution:**
1. Check your internet connection
2. Try disabling VPN
3. Check firewall settings

### "Cannot connect to localhost:5000"
**Problem:** Backend server not running

**Solution:**
```bash
cd backend
npm run dev
```

## 🔐 Security Notes

### Current Setup (Development)
- ✅ MongoDB Atlas (cloud database)
- ✅ JWT authentication configured
- ✅ Password hashing enabled
- ✅ Input validation active
- ⚠️ IP whitelisted (may need to update)

### For Production
1. **Change JWT Secret:**
   - Generate a strong random secret (32+ characters)
   - Update in `.env`: `JWT_SECRET=your_new_secret_key`

2. **Whitelist Specific IPs:**
   - In MongoDB Atlas, remove 0.0.0.0/0
   - Add only your server's IP address

3. **Enable HTTPS:**
   - Use SSL certificates
   - Hosting platforms (Heroku, Railway, Render) provide this

4. **Environment Variables:**
   - Never commit `.env` file
   - Use hosting platform's environment variable settings

## 📈 Next Steps

1. ✅ Backend running with MongoDB Atlas
2. ✅ Sample data loaded
3. ✅ API tested and working
4. 🔄 **Next:** Connect your React Native frontend
5. 🔄 **Then:** Test end-to-end flow
6. 🔄 **Finally:** Deploy to production

## 📚 Documentation

- **Full Backend Docs:** `backend/README.md`
- **API Reference:** `backend/API_REFERENCE.md`
- **Integration Guide:** `BACKEND_INTEGRATION_GUIDE.md`
- **Quick Start:** `QUICK_START_BACKEND.md`
- **Deployment:** `DEPLOYMENT_CHECKLIST.md`

## ✅ Verification Checklist

- [ ] Dependencies installed (`npm install`)
- [ ] Database connection successful (`npm run test-db`)
- [ ] Database seeded (`npm run seed`)
- [ ] Server running (`npm run dev`)
- [ ] Health check passes
- [ ] Login works
- [ ] Can fetch data with token
- [ ] Data visible in MongoDB Atlas

## 🎉 You're All Set!

Your CampusSync backend is now:
- ✅ Connected to MongoDB Atlas (cloud database)
- ✅ Running with sample data
- ✅ Ready for frontend integration
- ✅ Secured with JWT authentication
- ✅ Accessible at http://localhost:5000

**Start building your mobile app!** 🚀

---

**Need Help?**
- Check `backend/README.md` for detailed docs
- Review `BACKEND_INTEGRATION_GUIDE.md` for frontend setup
- Test all endpoints with the Postman collection
