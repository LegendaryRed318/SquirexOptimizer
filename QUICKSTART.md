# ⚡ SQUIRE X OPTIMIZER OS - Quick Start Guide

## 🚀 Get Running in 5 Minutes!

### Step 1: Run the App (Development)

**Terminal 1 - Start Frontend:**
```powershell
cd C:\Users\olami\Documents\squiretheultimzate\frontend
npm run dev
```
*Wait for "Local: http://localhost:1420/"*

**Terminal 2 - Start Tauri:**
```powershell
cd C:\Users\olami\Documents\squiretheultimzate\src-tauri
cargo tauri dev
```

✅ **App should open automatically!**

---

### Step 2: Test Core Features

#### 📊 Dashboard
- Watch real-time CPU/Memory metrics update
- See the performance chart populate with data
- Click "Scan for Games"

#### 💻 System Optimizer
- Toggle optimization tweaks
- Click "Apply Selected Tweaks"
- See toast notification

#### 🌐 Network Optimizer
- Select a network profile
- Click "Flush DNS" (requires admin)
- Click "Reset Winsock" (requires admin)

#### 🎨 Graphics Tuner
- View detected GPU
- Select performance preset
- Toggle advanced tweaks

#### 🎮 Game Profiles
- View available game profiles
- Launch a supported game
- Click "Auto-detect Games"

---

### Step 3: Build Production Version

```powershell
cd C:\Users\olami\Documents\squiretheultimzate\src-tauri
cargo tauri build
```

**Find installers in:**
- `src-tauri\target\release\bundle\msi\` - MSI installer
- `src-tauri\target\release\bundle\nsis\` - NSIS installer

---

## 🔧 Optional: Enable Advanced Features

### OAuth Authentication

1. **Create OAuth Apps:**
   - [Google Cloud Console](https://console.cloud.google.com/)
   - [Discord Developer Portal](https://discord.com/developers/applications)

2. **Set Environment Variables:**
```powershell
$env:GOOGLE_CLIENT_ID="your_client_id"
$env:GOOGLE_CLIENT_SECRET="your_client_secret"
$env:DISCORD_CLIENT_ID="your_client_id"
$env:DISCORD_CLIENT_SECRET="your_client_secret"
```

3. **Restart the app**

### Cloud Sync

1. **Set up backend API** (see ADVANCED_FEATURES.md)
2. **Update API URL** in `src-tauri/src/cloud/mod.rs`
3. **Rebuild the app**

---

## 🎯 Run as Administrator

For full functionality (registry tweaks, network optimization):

1. Right-click the app executable
2. Select "Run as administrator"
3. Approve UAC prompt

---

## 📝 Quick Troubleshooting

### App won't compile?
```powershell
cd src-tauri
cargo clean
cargo build
```

### Frontend not loading?
```powershell
cd frontend
rm -r node_modules
npm install
```

### Port already in use?
- Kill the process using port 1420
- Or wait for Vite to use next available port

---

## 🎓 Next Steps

1. ✅ Test all features
2. ✅ Run benchmark tool
3. ✅ Try OAuth login (if configured)
4. ✅ Build production installer
5. ✅ Share with friends!

---

## 📚 More Information

- **Full Features**: See `FEATURES.md`
- **Build Guide**: See `BUILD_GUIDE.md`
- **Advanced Features**: See `ADVANCED_FEATURES.md`
- **Implementation**: See `IMPLEMENTATION_SUMMARY.md`

---

## 🎉 You're Ready!

Your SQUIRE X OPTIMIZER OS is now fully functional with:
- Real-time monitoring
- System optimization
- Network optimization
- GPU detection
- Game detection
- Benchmark tool
- OAuth (optional)
- Cloud sync (optional)

**Enjoy optimizing!** 🚀
