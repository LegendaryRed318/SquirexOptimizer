# 🔐 OAuth & Backend Setup Guide

## 🎯 Complete Setup in 3 Steps

---

## Step 1: Start the Backend Server

### Install Dependencies
```powershell
cd C:\Users\olami\Documents\squiretheultimzate\backend
npm install
```

### Start the Server
```powershell
npm run dev
```

You should see:
```
🚀 SQUIRE X OPTIMIZER OS - Backend API
=====================================
✅ Server running on http://localhost:3001
```

**Keep this terminal open!**

---

## Step 2: Configure OAuth (Optional)

### Option A: Use Without OAuth (Recommended for Testing)
The app works without OAuth! You can:
- ✅ Use cloud sync locally
- ✅ Use community features
- ✅ Save/load profiles

Just skip OAuth setup and everything else works!

### Option B: Set Up Real OAuth

#### Google OAuth Setup

1. **Go to**: https://console.cloud.google.com/
2. **Create Project**: "SQUIRE X OPTIMIZER"
3. **Enable API**: Google+ API
4. **Create Credentials**:
   - Type: OAuth client ID
   - Application type: Desktop app
   - Name: SQUIRE X OPTIMIZER
5. **Copy Credentials**

#### Discord OAuth Setup

1. **Go to**: https://discord.com/developers/applications
2. **New Application**: "SQUIRE X OPTIMIZER"
3. **OAuth2 Tab**:
   - Add redirect: `http://localhost:3000/auth/callback`
4. **Copy Credentials**

#### Add to .env File

Edit `src-tauri/.env`:
```bash
GOOGLE_CLIENT_ID=your_google_client_id_here
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
DISCORD_CLIENT_ID=your_discord_client_id_here
DISCORD_CLIENT_SECRET=your_discord_client_secret_here
```

---

## Step 3: Run the App

### Terminal 1: Backend (Already Running)
```powershell
cd backend
npm run dev
```

### Terminal 2: Frontend
```powershell
cd frontend
npm run dev
```

### Terminal 3: Tauri
```powershell
cd src-tauri
cargo tauri dev
```

---

## ✅ Test the Features

### 1. Cloud Sync (Works Immediately!)

**Save a Profile:**
```typescript
// In the app, this happens automatically when you apply tweaks
// Profiles are saved locally AND synced to backend
```

**Test in Settings:**
1. Go to **Settings** page
2. Look for "Cloud Sync" section
3. Click "Sync Now"
4. Check backend terminal for sync activity

### 2. Community Features (Works Immediately!)

**View Community Feed:**
1. Go to **Community Hub** page
2. See the welcome post
3. View leaderboard
4. Check trending topics

**Create a Post:**
```typescript
// The UI is ready, backend accepts posts
// POST to http://localhost:3001/community/posts
```

### 3. OAuth Login (If Configured)

**Test Google Login:**
1. Go to **Settings** page
2. Click "Login with Google"
3. Browser opens with OAuth flow
4. Approve permissions
5. Return to app (logged in!)

---

## 🧪 Verify Everything Works

### Check Backend Health
```powershell
curl http://localhost:3001/health
```

Expected response:
```json
{
  "status": "ok",
  "timestamp": "2025-10-12T20:00:00.000Z",
  "version": "1.0.0"
}
```

### Check Profiles Endpoint
```powershell
curl http://localhost:3001/profiles
```

Expected response:
```json
[]
```

### Check Community Feed
```powershell
curl http://localhost:3001/community/feed
```

Expected response:
```json
[
  {
    "id": "1",
    "author": "System",
    "content": "Welcome to SQUIRE X OPTIMIZER OS Community! 🚀",
    "likes": 42,
    "comments": 5
  }
]
```

---

## 📁 Backend Data Storage

All data is stored in `backend/data/`:
- `profiles.json` - User optimization profiles
- `users.json` - User accounts (if using OAuth)
- `posts.json` - Community posts

You can view/edit these files directly!

---

## 🔧 Troubleshooting

### Backend won't start
```powershell
# Make sure port 3001 is free
netstat -ano | findstr :3001

# Kill process if needed
taskkill /PID <process_id> /F

# Reinstall dependencies
rm -r node_modules
npm install
```

### OAuth not working
- Make sure you added credentials to `.env`
- Restart the Tauri app after changing `.env`
- Check redirect URLs match exactly

### Cloud sync not working
- Make sure backend is running on port 3001
- Check `src-tauri/src/cloud/mod.rs` has correct API URL
- Look for errors in backend terminal

---

## 🎉 What Works Now

### ✅ Without OAuth
- Cloud profile sync (local backend)
- Community feed
- Leaderboard
- Trending topics
- Profile save/load
- All system optimizations

### ✅ With OAuth (Optional)
- Google login
- Discord login
- User profiles
- Authenticated API calls

---

## 🚀 Production Deployment (Future)

When ready to deploy:

1. **Deploy Backend**:
   - Use Heroku, Railway, or AWS
   - Set environment variables
   - Update API_BASE_URL in `cloud/mod.rs`

2. **Update OAuth Redirects**:
   - Change from localhost to production URL
   - Update in Google/Discord consoles

3. **Add Database**:
   - Replace JSON files with PostgreSQL/MongoDB
   - Add proper authentication middleware

---

## 📝 Quick Reference

**Backend Commands:**
```powershell
npm run dev      # Start with hot reload
npm start        # Start production mode
```

**Backend Endpoints:**
```
GET  /health                      - Health check
GET  /profiles                    - List profiles
POST /profiles                    - Create profile
GET  /community/feed              - Get posts
POST /community/posts             - Create post
GET  /community/leaderboard       - Get leaderboard
GET  /community/trending          - Get trending topics
```

**Environment Variables:**
```bash
PORT=3001                         # Server port
GOOGLE_CLIENT_ID=...              # Google OAuth
GOOGLE_CLIENT_SECRET=...          # Google OAuth
DISCORD_CLIENT_ID=...             # Discord OAuth
DISCORD_CLIENT_SECRET=...         # Discord OAuth
```

---

## 🎊 You're All Set!

Your app now has:
- ✅ Working backend API
- ✅ Cloud profile sync
- ✅ Community features
- ✅ OAuth ready (optional)
- ✅ Local data storage

**Everything works without OAuth - just start the backend and go!** 🚀
