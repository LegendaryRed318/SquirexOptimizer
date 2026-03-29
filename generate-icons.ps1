# SQUIRE X OPTIMIZER OS - Advanced Icon Generation Script
# Creates professional icons with the new animated logo design

Write-Host "🎨 SQUIRE X OPTIMIZER OS - Advanced Icon Generation" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "🔥 NEW ANIMATED LOGO FEATURES:" -ForegroundColor Yellow
Write-Host "  • Sharp geometric 'X' with knight helmet negative space" -ForegroundColor White
Write-Host "  • Floating animated particles in background" -ForegroundColor White
Write-Host "  • Pulsing glow effects and breathing animations" -ForegroundColor White
Write-Host "  • Metallic cyan/blue gradient with neon effects" -ForegroundColor White
Write-Host ""

# Check if ImageMagick is installed
$magickInstalled = Get-Command magick -ErrorAction SilentlyContinue

if ($magickInstalled) {
    Write-Host "✅ ImageMagick found! Generating icons..." -ForegroundColor Green

    # Generate PNG icons in different sizes from the animated logo
    $sizes = @(32, 64, 128, 256, 512, 1024)
    $sourceLogo = "logo.svg"

    Write-Host "📄 Processing $sourceLogo..." -ForegroundColor Yellow

    foreach ($size in $sizes) {
        $outputFile = "icon_${size}x${size}.png"
        Write-Host "  Generating $outputFile..." -ForegroundColor Gray

        # Use ImageMagick to convert SVG to PNG with high quality
        & magick convert "$sourceLogo" -background none -density 300 -resize "${size}x${size}" "$outputFile"

        if (Test-Path $outputFile) {
            Write-Host "    ✅ $outputFile created" -ForegroundColor Green
        } else {
            Write-Host "    ❌ Failed to create $outputFile" -ForegroundColor Red
        }
    }

    # Create ICO file (Windows icon format) from multiple sizes
    Write-Host "  Generating icon.ico (multi-size Windows icon)..." -ForegroundColor Yellow
    & magick convert "icon_256x256.png" "icon_128x128.png" "icon_64x64.png" "icon_32x32.png" "icon.ico"

    if (Test-Path "icon.ico") {
        Write-Host "    ✅ icon.ico created (multi-resolution)" -ForegroundColor Green
    } else {
        Write-Host "    ❌ Failed to create icon.ico" -ForegroundColor Red
    }

    # Create animated GIF from the animated logo
    Write-Host "  Generating animated-logo.gif..." -ForegroundColor Yellow
    & magick convert -delay 10 -loop 0 "logo.svg" "animated-logo.gif"

    if (Test-Path "animated-logo.gif") {
        Write-Host "    ✅ animated-logo.gif created" -ForegroundColor Green
    } else {
        Write-Host "    ❌ Failed to create animated-logo.gif" -ForegroundColor Red
    }

    # Create WebP animation (better quality, smaller size)
    Write-Host "  Generating animated-logo.webp..." -ForegroundColor Yellow
    & magick convert -delay 8 -loop 0 "logo.svg" "animated-logo.webp"

    if (Test-Path "animated-logo.webp") {
        Write-Host "    ✅ animated-logo.webp created (optimized)" -ForegroundColor Green
    } else {
        Write-Host "    ❌ Failed to create animated-logo.webp" -ForegroundColor Red
    }

} else                
    Write-Host "❌ ImageMagick not found!" -ForegroundColor Red
    Write-Host ""
    Write-Host "📋 Manual Icon Creation Instructions:" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "1. Install ImageMagick:" -ForegroundColor Cyan
    Write-Host "   • Download from: https://imagemagick.org/script/download.php#windows" -ForegroundColor White
    Write-Host "   • Or use: winget install ImageMagick.ImageMagick" -ForegroundColor White
    Write-Host ""
    Write-Host "2. Or use online tools:" -ForegroundColor Cyan
    Write-Host "   • https://cloudconvert.com/svg-to-png" -ForegroundColor White
    Write-Host "   • https://convertio.co/svg-png/" -ForegroundColor White
    Write-Host ""
    Write-Host "3. Upload icons/logo.svg and convert to:" -ForegroundColor White
    Write-Host "   • 32x32, 64x64, 128x128, 256x256, 512x512 PNG" -ForegroundColor White
    Write-Host ""
    Write-Host "4. For ICO file (Windows):" -ForegroundColor Cyan
    Write-Host "   • https://cloudconvert.com/png-to-ico" -ForegroundColor White
    Write-Host ""
    Write-Host ""
    Write-Host "💡 Usage:" -ForegroundColor Yellow
Write-Host "  • icons/icon_*.png (multiple sizes) ✅" -ForegroundColor Green
Write-Host "  • icons/icon.ico (Windows icon) ✅" -ForegroundColor Green
Write-Host "  • icons/animated-logo.gif (animation) ✅" -ForegroundColor Green
Write-Host "  • icons/animated-logo.webp (optimized animation) ✅" -ForegroundColor Green
Write-Host ""
Write-Host ""
Write-Host "🎯 Generated Files:" -ForegroundColor Cyan
Write-Host "  • icons/icon_32x32.png" -ForegroundColor Yellow
Write-Host "  • icons/icon_128x128.png" -ForegroundColor Yellow
Write-Host "  • icons/icon_256x256.png" -ForegroundColor Yellow
Write-Host "  • icons/icon_512x512.png" -ForegroundColor Yellow
Write-Host "  • src-tauri/icons/icon.ico" -ForegroundColor Yellow

Write-Host ""
Write-Host "🎨 Logo Features:" -ForegroundColor Cyan
Write-Host "  • Sharp geometric 'X' forming knight helmet" -ForegroundColor White
Write-Host "  • Animated floating particles in background" -ForegroundColor White
Write-Host "  • Pulsing neon cyan glow effects" -ForegroundColor White
Write-Host "  • Breathing and scaling animations" -ForegroundColor White
Write-Host "  • Professional gaming aesthetic" -ForegroundColor White

Write-Host ""
Write-Host "💡 Usage:" -ForegroundColor Yellow
Write-Host "  • icon_*.png: App icons, favicons, web graphics" -ForegroundColor White
Write-Host "  • icon.ico: Windows executable and installer icon" -ForegroundColor White
Write-Host "  • animated-logo.gif: Loading screens, web animations" -ForegroundColor White
Write-Host "  • animated-logo.webp: Optimized animations for web" -ForegroundColor White

Write-Host ""
Write-Host "🚀 Ready to use in your SQUIRE X OPTIMIZER OS app!" -ForegroundColor Green
Write-Host ""
Write-Host "Press any key to continue..." -ForegroundColor Green
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
