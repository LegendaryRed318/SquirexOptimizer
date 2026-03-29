import { BrowserWindow, ipcMain, screen } from 'electron'
import path from 'path'

export class FPSOverlay {
  private overlayWindow: BrowserWindow | null = null
  private isVisible = true
  private position = { x: 20, y: 20 }
  private metrics = { fps: 0, frameTime: 0, ping: 0 }
  private frameCount = 0
  private lastTime = 0
  private animationFrameId: number | null = null
  private pingInterval: NodeJS.Timeout | null = null

  constructor() {
    this.setupIPC()
  }

  private setupIPC() {
    ipcMain.handle('fps-overlay:toggle', (_, isVisible: boolean) => {
      this.isVisible = isVisible
      if (this.overlayWindow) {
        this.overlayWindow.setAlwaysOnTop(isVisible, 'screen-saver')
        this.overlayWindow.setVisibleOnAllWorkspaces(isVisible, { visibleOnFullScreen: true })
      }
      return isVisible
    })

    ipcMain.handle('fps-overlay:set-position', (_, position: { x: number; y: number }) => {
      this.position = position
      if (this.overlayWindow) {
        this.overlayWindow.setPosition(Math.round(position.x), Math.round(position.y))
      }
    })

    ipcMain.handle('fps-overlay:get-position', () => this.position)
    ipcMain.handle('fps-overlay:get-metrics', () => this.metrics)
  }

  private updateFPS() {
    const now = performance.now()
    this.frameCount++

    if (now - this.lastTime >= 1000) {
      this.metrics.fps = Math.round((this.frameCount * 1000) / (now - this.lastTime))
      this.metrics.frameTime = 1000 / this.metrics.fps
      this.frameCount = 0
      this.lastTime = now
      this.updateOverlay()
    }

    // Use setTimeout instead of requestAnimationFrame for Node.js environment
    setTimeout(() => this.updateFPS(), 16) // ~60fps
  }

  private async updatePing() {
    try {
      const start = Date.now()
      // Replace with your actual ping endpoint
      const response = await fetch('http://localhost:3001/health', {
        method: 'HEAD',
        cache: 'no-cache'
      })
      if (response.ok) {
        this.metrics.ping = Date.now() - start
        this.updateOverlay()
      }
    } catch (error) {
      console.error('Ping update failed:', error)
    }
  }

  private updateOverlay() {
    if (!this.overlayWindow) return

    this.overlayWindow.webContents.send('fps-update', this.metrics)
  }

  public createWindow() {
    if (this.overlayWindow) return

    const { width, height } = screen.getPrimaryDisplay().workAreaSize

    this.overlayWindow = new BrowserWindow({
      x: this.position.x,
      y: this.position.y,
      width: 220,
      height: 150,
      frame: false,
      transparent: true,
      alwaysOnTop: true,
      focusable: true,
      movable: true,
      resizable: true,
      minimizable: false,
      closable: false,
      skipTaskbar: true,
      hasShadow: false,
      webPreferences: {
        nodeIntegration: true,
        contextIsolation: false,
      },
      show: false,
      titleBarStyle: 'hidden',
      titleBarOverlay: false
    })

    this.overlayWindow.setAlwaysOnTop(true, 'screen-saver')
    this.overlayWindow.setVisibleOnAllWorkspaces(true, { visibleOnFullScreen: true })
    this.overlayWindow.setFullScreenable(false)
    this.overlayWindow.setMenuBarVisibility(false)

    // Enable dragging for the entire window
    this.overlayWindow.setMovable(true)

    this.overlayWindow.loadFile(path.join(process.cwd(), 'public/fps-overlay.html'))

    // Add debugging to verify file loading
    this.overlayWindow.webContents.on('did-finish-load', () => {
      console.log('FPS Overlay HTML loaded successfully')
    })

    this.overlayWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
      console.error('Failed to load FPS overlay HTML:', errorCode, errorDescription)
    })

    this.overlayWindow.on('ready-to-show', () => {
      if (this.overlayWindow) {
        this.overlayWindow.show()
        this.startMonitoring()
      }
    })

    this.overlayWindow.on('closed', () => {
      this.overlayWindow = null
      this.stopMonitoring()
    })
  }

  public startMonitoring() {
    this.lastTime = performance.now()
    this.updateFPS()
    this.pingInterval = setInterval(() => this.updatePing(), 5000)
  }

  public stopMonitoring() {
    if (this.animationFrameId) {
      clearTimeout(this.animationFrameId)
      this.animationFrameId = null
    }
    if (this.pingInterval) {
      clearInterval(this.pingInterval)
      this.pingInterval = null
    }
  }

  public show() {
    this.isVisible = true
    this.overlayWindow?.show()
    this.overlayWindow?.setAlwaysOnTop(true, 'screen-saver')
  }

  public hide() {
    this.isVisible = false
    this.overlayWindow?.hide()
  }

  public toggle() {
    if (this.isVisible) {
      this.hide()
    } else {
      this.show()
    }
    return this.isVisible
  }

  public setPosition(position: { x: number; y: number }) {
    this.position = position
    if (this.overlayWindow) {
      this.overlayWindow.setPosition(Math.round(position.x), Math.round(position.y))
    }
  }

  public getPosition() {
    return this.position
  }

  public destroy() {
    this.stopMonitoring()
    this.overlayWindow?.close()
    this.overlayWindow = null
  }
}

export const fpsOverlay = new FPSOverlay()
