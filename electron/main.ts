import { app, BrowserWindow, ipcMain, screen } from 'electron'
import path from 'path'
import { fpsOverlay } from './fpsOverlay'

let mainWindow: BrowserWindow | null = null

async function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js'),
    },
    show: false,
    backgroundColor: '#0f172a',
  })

  // Load the index.html file
  if (process.env.NODE_ENV === 'development') {
    await mainWindow.loadURL('http://localhost:3000')
    // Open the DevTools in development mode
    mainWindow.webContents.openDevTools()
  } else {
    await mainWindow.loadFile(path.join(process.cwd(), 'build/index.html'))
  }

  mainWindow.once('ready-to-show', () => {
    if (mainWindow) {
      mainWindow.show()
      // Initialize FPS overlay after main window is ready
      fpsOverlay.createWindow()
    }
  })

  // Handle window closing
  mainWindow.on('closed', () => {
    mainWindow = null
    fpsOverlay.destroy()
  })

  // Handle FPS overlay drag events
  ipcMain.on('fps-overlay:drag-start', () => {
    if (mainWindow && mainWindow.isMinimized()) {
      mainWindow.restore()
    }
  })

  // Handle FPS overlay move events
  ipcMain.on('fps-overlay:move', (_, { deltaX, deltaY }) => {
    try {
      // Get the overlay window from the fpsOverlay instance
      const overlayWindow = (fpsOverlay as any).overlayWindow
      if (overlayWindow && !overlayWindow.isDestroyed()) {
        const [currentX, currentY] = overlayWindow.getPosition()

        // Calculate new position with bounds checking
        const screenSize = require('electron').screen.getPrimaryDisplay().workAreaSize
        const newX = Math.max(0, Math.min(currentX + deltaX, screenSize.width - 220))
        const newY = Math.max(0, Math.min(currentY + deltaY, screenSize.height - 150))

        overlayWindow.setPosition(Math.round(newX), Math.round(newY))
        console.log('FPS Overlay moved to:', newX, newY)
      } else {
        console.warn('Overlay window not available for dragging')
      }
    } catch (error) {
      console.error('Error moving FPS overlay:', error)
    }
  })

  // Handle FPS overlay resize events
  ipcMain.handle('fps-overlay:resize', (_, { width, height }) => {
    try {
      const overlayWindow = (fpsOverlay as any).overlayWindow
      if (overlayWindow && !overlayWindow.isDestroyed()) {
        // Ensure minimum and maximum sizes
        const minWidth = 180
        const minHeight = 120
        const maxWidth = 400
        const maxHeight = 300

        const newWidth = Math.max(minWidth, Math.min(width, maxWidth))
        const newHeight = Math.max(minHeight, Math.min(height, maxHeight))

        overlayWindow.setSize(Math.round(newWidth), Math.round(newHeight))
        console.log('FPS Overlay resized to:', newWidth, newHeight)
        return { width: newWidth, height: newHeight }
      }
    } catch (error) {
      console.error('Error resizing FPS overlay:', error)
    }
    return { width: 220, height: 150 }
  })

  // Handle FPS overlay get size
  ipcMain.handle('fps-overlay:get-size', () => {
    try {
      const overlayWindow = (fpsOverlay as any).overlayWindow
      if (overlayWindow && !overlayWindow.isDestroyed()) {
        const [width, height] = overlayWindow.getSize()
        return { width, height }
      }
    } catch (error) {
      console.error('Error getting FPS overlay size:', error)
    }
    return { width: 220, height: 150 }
  })

  // Handle FPS overlay opacity changes (client-side only)
  ipcMain.on('fps-overlay:set-opacity', (_, opacity) => {
    console.log('FPS Overlay opacity set to:', opacity)
  })

  // Handle tweaks system
  ipcMain.handle('apply-tweak', async (_, tweakId: string) => {
    try {
      // Simulate applying a tweak (in a real implementation, this would use system APIs)
      console.log(`Applying tweak: ${tweakId}`);

      // Simulate different tweak results
      const tweakResults: Record<string, any> = {
        'disable-fullscreen-optimizations': { success: true, message: 'Fullscreen optimizations disabled', performance_impact: 15.0, requires_reboot: false },
        'game-mode-enable': { success: true, message: 'Game Mode enabled', performance_impact: 8.0, requires_reboot: false },
        'mouse-polling-rate': { success: true, message: 'Mouse polling rate set to 1000Hz', performance_impact: 5.0, requires_reboot: false },
        'cpu-priority-boost': { success: true, message: 'CPU priority boosted for games', performance_impact: 12.0, requires_reboot: false },
        'gpu-performance-mode': { success: true, message: 'GPU set to performance mode', performance_impact: 10.0, requires_reboot: false },
        'high-performance-power': { success: true, message: 'High performance power plan activated', performance_impact: 15.0, requires_reboot: false },
        'memory-cleanup': { success: true, message: 'Memory cleaned up successfully', performance_impact: 20.0, requires_reboot: false },
        'tcp-optimization': { success: true, message: 'TCP settings optimized for gaming', performance_impact: 25.0, requires_reboot: true },
        'disable-visual-effects': { success: true, message: 'Visual effects disabled', performance_impact: 8.0, requires_reboot: false }
      };

      const result = tweakResults[tweakId] || { success: false, message: `Tweak ${tweakId} not implemented`, performance_impact: 0, requires_reboot: false };

      return result;
    } catch (error) {
      console.error('Error applying tweak:', error);
      return { success: false, message: 'Failed to apply tweak', performance_impact: 0, requires_reboot: false };
    }
  });

  ipcMain.handle('analyze-system', async () => {
    try {
      // Simulate AI system analysis (in a real implementation, this would use actual system monitoring)
      console.log('Analyzing system for optimization suggestions');

      const suggestions = [
        {
          id: 'cpu-high-usage',
          tweakId: 'cpu-priority-boost',
          reason: 'High CPU usage detected. Boosting process priority can improve responsiveness.',
          confidence: 0.85,
          expectedImpact: 15,
          priority: 'high'
        },
        {
          id: 'ram-cleanup',
          tweakId: 'memory-cleanup',
          reason: 'High memory usage detected. Cleaning up unused memory can improve performance.',
          confidence: 0.92,
          expectedImpact: 20,
          priority: 'high'
        },
        {
          id: 'gpu-optimize',
          tweakId: 'gpu-performance-mode',
          reason: 'GPU running at maximum capacity. Optimizing settings can improve frame rates.',
          confidence: 0.88,
          expectedImpact: 18,
          priority: 'high'
        }
      ];

      return suggestions;
    } catch (error) {
      console.error('Error analyzing system:', error);
      return [];
    }
  });
}

// This method will be called when Electron has finished initialization
app.whenReady().then(createWindow)

// Quit when all windows are closed, except on macOS
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit()
  }
})

app.on('activate', () => {
  // On macOS it's common to re-create a window when the dock icon is clicked
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow()
  }
})

// Handle FPS overlay toggle from renderer
ipcMain.handle('fps-overlay:toggle', (_, isVisible: boolean) => {
  if (isVisible) {
    fpsOverlay.show()
  } else {
    fpsOverlay.hide()
  }
  return isVisible
})

// Handle FPS overlay position updates
ipcMain.handle('fps-overlay:set-position', (_, position: { x: number; y: number }) => {
  fpsOverlay.setPosition(position)
})

// Handle FPS overlay position requests
ipcMain.handle('fps-overlay:get-position', () => {
  return fpsOverlay.getPosition()
})
