# 🏗️ SQUIRE X OPTIMIZER OS - Build Guide

## 📋 Prerequisites

### Required Software
- **Node.js** 18+ ([Download](https://nodejs.org/))
- **Rust** 1.70+ ([Install](https://rustup.rs/))
- **Visual Studio Build Tools** (Windows)
  - Install from [Visual Studio Downloads](https://visualstudio.microsoft.com/downloads/)
  - Select "Desktop development with C++"
- **WebView2** Runtime (Usually pre-installed on Windows 10/11)

### Optional Tools
- **WiX Toolset** v3 - For MSI installer generation
- **NSIS** - For NSIS installer generation

## 🚀 Development Build

### 1. Install Dependencies

**Frontend:**
```bash
cd frontend
npm install
```

**Backend (Rust):**
```bash
cd src-tauri
cargo build
```

### 2. Run Development Mode

**Option A: Two Terminals (Recommended)**

Terminal 1 - Frontend:
```bash
cd frontend
npm run dev
```

Terminal 2 - Tauri:
```bash
cd src-tauri
cargo tauri dev
```

**Option B: Automatic (if configured)**
```bash
cd src-tauri
cargo tauri dev
```

## 📦 Production Build

### 1. Build for Release

```bash
cd src-tauri
cargo tauri build
```

This will:
- Build the frontend in production mode
- Compile Rust with optimizations
- Generate installers in `src-tauri/target/release/bundle/`

### 2. Build Outputs

After building, you'll find:

**Windows:**
- `src-tauri/target/release/bundle/msi/` - MSI installer
- `src-tauri/target/release/bundle/nsis/` - NSIS installer
- `src-tauri/target/release/squire-optimizer-os.exe` - Standalone executable

### 3. Installer Types

**MSI (Windows Installer)**
- Professional installer format
- Better for enterprise deployment
- Supports silent installation
- Integrates with Windows Installer service

**NSIS (Nullsoft Scriptable Install System)**
- Lightweight installer
- More customization options
- Faster installation
- Better for consumer distribution

## ⚙️ Build Configuration

### Optimization Levels

The `Cargo.toml` is configured for maximum optimization:

```toml
[profile.release]
opt-level = "z"        # Optimize for size
codegen-units = 1      # Better optimization
lto = true             # Link-time optimization
```

### Bundle Configuration

Edit `src-tauri/tauri.conf.json` to customize:

```json
{
  "bundle": {
    "active": true,
    "targets": ["msi", "nsis"],
    "publisher": "Your Name",
    "copyright": "Copyright © 2025 Your Name"
  }
}
```

## 🔧 Advanced Build Options

### Build for Specific Target

```bash
# MSI only
cargo tauri build --bundles msi

# NSIS only
cargo tauri build --bundles nsis

# Both
cargo tauri build --bundles msi nsis
```

### Debug Build with Optimizations

```bash
cargo tauri build --debug
```

### Clean Build

```bash
cd src-tauri
cargo clean
cargo tauri build
```

## 🎯 Build Troubleshooting

### Common Issues

**Issue: "WebView2 not found"**
- Solution: Install WebView2 Runtime from Microsoft

**Issue: "MSVC not found"**
- Solution: Install Visual Studio Build Tools with C++ workload

**Issue: "npm install fails"**
- Solution: Delete `node_modules` and `package-lock.json`, then run `npm install` again

**Issue: "Rust compilation errors"**
- Solution: Update Rust with `rustup update`

**Issue: "Icon not found"**
- Solution: Ensure `src-tauri/icons/icon.ico` exists

### Performance Tips

1. **Use Release Mode**: Always build with `--release` for production
2. **Enable LTO**: Link-time optimization reduces binary size
3. **Strip Symbols**: Add `strip = true` to `Cargo.toml` release profile
4. **Optimize Dependencies**: Use `cargo tree` to check dependency sizes

## 📊 Build Metrics

### Expected Build Times
- **Development Build**: 2-5 minutes (first time)
- **Incremental Build**: 10-30 seconds
- **Production Build**: 5-10 minutes
- **Clean Build**: 10-15 minutes

### Expected Sizes
- **Executable**: ~15-25 MB
- **MSI Installer**: ~20-30 MB
- **NSIS Installer**: ~18-28 MB

## 🔐 Code Signing (Optional)

### Windows Code Signing

1. **Obtain a Code Signing Certificate**
   - Purchase from a Certificate Authority (CA)
   - Or use a self-signed certificate for testing

2. **Configure in tauri.conf.json**
```json
{
  "bundle": {
    "windows": {
      "certificateThumbprint": "YOUR_CERT_THUMBPRINT",
      "digestAlgorithm": "sha256",
      "timestampUrl": "http://timestamp.digicert.com"
    }
  }
}
```

3. **Build with Signing**
```bash
cargo tauri build
```

## 🚢 Distribution

### Manual Distribution
1. Upload installers to your website
2. Provide download links
3. Include installation instructions

### Automatic Updates (Future)
- Configure Tauri updater in `tauri.conf.json`
- Host update manifests
- Implement update checking in the app

## 📝 Build Checklist

Before releasing:
- [ ] Update version in `Cargo.toml` and `package.json`
- [ ] Test all features in release build
- [ ] Verify installer works correctly
- [ ] Check file sizes are reasonable
- [ ] Test on clean Windows installation
- [ ] Verify all dependencies are included
- [ ] Test uninstaller
- [ ] Update README and CHANGELOG
- [ ] Create release notes
- [ ] Tag release in Git

## 🎉 Continuous Integration (Optional)

### GitHub Actions Example

Create `.github/workflows/build.yml`:

```yaml
name: Build

on:
  push:
    tags:
      - 'v*'

jobs:
  build:
    runs-on: windows-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: 18
      - uses: actions-rs/toolchain@v1
        with:
          toolchain: stable
      - name: Install dependencies
        run: |
          cd frontend
          npm install
      - name: Build
        run: |
          cd src-tauri
          cargo tauri build
      - name: Upload artifacts
        uses: actions/upload-artifact@v3
        with:
          name: installers
          path: src-tauri/target/release/bundle/
```

## 📚 Additional Resources

- [Tauri Build Documentation](https://tauri.app/v1/guides/building/)
- [Rust Optimization Guide](https://doc.rust-lang.org/cargo/reference/profiles.html)
- [Windows Installer Best Practices](https://docs.microsoft.com/en-us/windows/win32/msi/windows-installer-best-practices)

---

**Need Help?** Check the [README.md](README.md) or open an issue on GitHub.
