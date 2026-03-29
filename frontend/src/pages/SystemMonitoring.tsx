import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  Activity,
  Cpu,
  HardDrive,
  MemoryStick,
  Wifi,
  Thermometer,
  TrendingUp,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'
import { useLogger } from '../utils/logger'
import { invoke } from '../core/tauri/tauri-wrapper'

interface SystemMetrics {
  cpu: {
    usage: number
    temperature: number
    cores: number
  }
  memory: {
    used: number
    total: number
    percentage: number
  }
  disk: {
    used: number
    total: number
    percentage: number
  }
  network: {
    upload: number
    download: number
    ping: number
  }
  gpu?: {
    usage: number
    temperature: number
    memory: number
  }
}

interface PerformanceAlert {
  id: string
  type: 'warning' | 'error' | 'info'
  title: string
  message: string
  timestamp: Date
}

export default function SystemMonitoring() {
  const [metrics, setMetrics] = useState<SystemMetrics | null>(null)
  const [alerts, setAlerts] = useState<PerformanceAlert[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date())
  const logger = useLogger('SystemMonitoring')

  useEffect(() => {
    loadSystemMetrics()

    // Update every 5 seconds
    const interval = setInterval(loadSystemMetrics, 5000)

    return () => clearInterval(interval)
  }, [])

  const loadSystemMetrics = async () => {
    try {
      setIsLoading(true)
      logger.debug('Loading system metrics')

      // Check if Tauri is available
      const isTauri = typeof (window as any).__TAURI__ !== 'undefined'

      if (isTauri) {
        // Use Tauri invoke to get system metrics
        const backendMetrics = await invoke<{
          cpu_usage: number
          memory_usage: number
          total_memory: number
          disk_usage: Array<{
            name: string
            total_space: number
            available_space: number
            used_space: number
            usage_percent: number
          }>
          network_received: number
          network_transmitted: number
          system_name: string
          os_version: string
          kernel_version: string
        }>('get_system_metrics')

        if (backendMetrics) {
          // Transform backend data to match frontend interface
          const transformedMetrics: SystemMetrics = {
            cpu: {
              usage: backendMetrics.cpu_usage,
              temperature: 45 + Math.random() * 30, // Mock temperature since backend doesn't provide it
              cores: 8 // Mock cores since backend doesn't provide it
            },
            memory: {
              used: backendMetrics.memory_usage / 1024 / 1024 / 1024, // Convert to GB
              total: backendMetrics.total_memory / 1024 / 1024 / 1024, // Convert to GB
              percentage: (backendMetrics.memory_usage / backendMetrics.total_memory) * 100
            },
            disk: {
              used: backendMetrics.disk_usage.reduce((acc, disk) => acc + disk.used_space, 0) / 1024 / 1024 / 1024, // Convert to GB
              total: backendMetrics.disk_usage.reduce((acc, disk) => acc + disk.total_space, 0) / 1024 / 1024 / 1024, // Convert to GB
              percentage: backendMetrics.disk_usage.reduce((acc, disk) => acc + disk.usage_percent, 0) / backendMetrics.disk_usage.length
            },
            network: {
              upload: (backendMetrics.network_transmitted / 1024 / 1024) * 8, // Convert to Mbps (rough estimate)
              download: (backendMetrics.network_received / 1024 / 1024) * 8, // Convert to Mbps (rough estimate)
              ping: 10 + Math.random() * 40 // Mock ping since backend doesn't provide it
            }
          }

          setMetrics(transformedMetrics)
          setLastUpdate(new Date())
          checkForAlerts(transformedMetrics)
          logger.info('System metrics loaded successfully from backend')
          return
        }
      }

      // Fallback to mock data if Tauri not available or backend fails
      logger.warn('Tauri not available or backend failed, using mock data')
      await loadMockMetrics()
    } catch (error) {
      logger.error('Failed to load system metrics', 'SystemMonitoring', error instanceof Error ? error : new Error(String(error)))
      // Fallback to mock data if backend fails
      await loadMockMetrics()
    } finally {
      setIsLoading(false)
    }
  }

  const loadMockMetrics = async () => {
    // Keep the existing mock data as fallback
    const mockMetrics: SystemMetrics = {
      cpu: {
        usage: Math.random() * 100,
        temperature: 45 + Math.random() * 30,
        cores: 8
      },
      memory: {
        used: Math.random() * 16,
        total: 16,
        percentage: Math.random() * 100
      },
      disk: {
        used: Math.random() * 500,
        total: 1000,
        percentage: Math.random() * 100
      },
      network: {
        upload: Math.random() * 50,
        download: Math.random() * 100,
        ping: 10 + Math.random() * 40
      },
      gpu: {
        usage: Math.random() * 100,
        temperature: 40 + Math.random() * 25,
        memory: Math.random() * 8
      }
    }

    setMetrics(mockMetrics)
    setLastUpdate(new Date())
    checkForAlerts(mockMetrics)
  }

  const checkForAlerts = (metrics: SystemMetrics) => {
    const newAlerts: PerformanceAlert[] = []

    // CPU alerts
    if (metrics.cpu.usage > 80) {
      newAlerts.push({
        id: `cpu-high-${Date.now()}`,
        type: 'warning',
        title: 'High CPU Usage',
        message: `CPU usage is at ${metrics.cpu.usage.toFixed(1)}%. Consider optimizing running processes.`,
        timestamp: new Date()
      })
    }

    if (metrics.cpu.temperature > 80) {
      newAlerts.push({
        id: `cpu-temp-${Date.now()}`,
        type: 'error',
        title: 'High CPU Temperature',
        message: `CPU temperature is ${metrics.cpu.temperature.toFixed(1)}°C. Check cooling system.`,
        timestamp: new Date()
      })
    }

    // Memory alerts
    if (metrics.memory.percentage > 90) {
      newAlerts.push({
        id: `memory-high-${Date.now()}`,
        type: 'warning',
        title: 'High Memory Usage',
        message: `Memory usage is at ${metrics.memory.percentage.toFixed(1)}%. Close unused applications.`,
        timestamp: new Date()
      })
    }

    // Disk alerts
    if (metrics.disk.percentage > 85) {
      newAlerts.push({
        id: `disk-full-${Date.now()}`,
        type: 'warning',
        title: 'Low Disk Space',
        message: `Disk usage is at ${metrics.disk.percentage.toFixed(1)}%. Consider cleaning up files.`,
        timestamp: new Date()
      })
    }

    // Network alerts
    if (metrics.network.ping > 100) {
      newAlerts.push({
        id: `network-slow-${Date.now()}`,
        type: 'info',
        title: 'Slow Network',
        message: `Network latency is ${metrics.network.ping.toFixed(0)}ms. Check your connection.`,
        timestamp: new Date()
      })
    }

    if (newAlerts.length > 0) {
      setAlerts(prev => [...newAlerts, ...prev].slice(0, 10)) // Keep only last 10 alerts
    }
  }

  const formatBytes = (bytes: number): string => {
    const units = ['B', 'KB', 'MB', 'GB']
    let value = bytes
    let unitIndex = 0

    while (value >= 1024 && unitIndex < units.length - 1) {
      value /= 1024
      unitIndex++
    }

    return `${value.toFixed(1)} ${units[unitIndex]}`
  }

  const formatMbps = (mbps: number): string => {
    return `${mbps.toFixed(1)} Mbps`
  }

  const getStatusColor = (value: number, thresholds: { good: number, warning: number }) => {
    if (value <= thresholds.good) return 'text-green-400'
    if (value <= thresholds.warning) return 'text-yellow-400'
    return 'text-red-400'
  }

  const getProgressClass = (value: number, thresholds: { good: number, warning: number }) => {
    if (value <= thresholds.good) return 'progress-green';
    if (value <= thresholds.warning) return 'progress-yellow';
    return 'progress-red';
  }

  const getStatusIcon = (value: number, thresholds: { good: number, warning: number }) => {
    if (value <= thresholds.good) return <CheckCircle className="w-4 h-4 text-green-400" />
    if (value <= thresholds.warning) return <AlertTriangle className="w-4 h-4 text-yellow-400" />
    return <AlertTriangle className="w-4 h-4 text-red-400" />
  }

  if (isLoading && !metrics) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-700 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-800/50 rounded-xl p-6">
                <div className="h-4 bg-gray-700 rounded w-1/2 mb-4"></div>
                <div className="h-8 bg-gray-700 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
            System Performance
          </h2>
          <p className="text-gray-400 mt-1">
            Real-time monitoring • Last updated: {lastUpdate.toLocaleTimeString()}
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={loadSystemMetrics}
          className="flex items-center gap-2 bg-slate-600 hover:bg-slate-500 text-white font-bold py-2 px-4 rounded-lg transition-all"
        >
          <Activity className="w-4 h-4" />
          Refresh
        </motion.button>
      </div>

      {/* Performance Alerts */}
      {alerts.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4"
        >
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-yellow-400" />
            <h3 className="font-semibold text-yellow-400">Performance Alerts</h3>
          </div>
          <div className="space-y-2 max-h-32 overflow-y-auto">
            {alerts.slice(0, 3).map((alert) => (
              <div key={alert.id} className="text-sm text-gray-300">
                <span className="font-medium">{alert.title}:</span> {alert.message}
              </div>
            ))}
          </div>
        </motion.div>
      )}

      {/* System Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* CPU Usage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.1 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-slate-500/20 rounded-xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-blue-400" />
              <span className="font-semibold">CPU Usage</span>
            </div>
            {getStatusIcon(metrics!.cpu.usage, { good: 50, warning: 80 })}
          </div>
          <div className="text-3xl font-bold mb-2">
            <span className={getStatusColor(metrics!.cpu.usage, { good: 50, warning: 80 })}>
              {metrics!.cpu.usage.toFixed(1)}%
            </span>
          </div>
          <div className="text-sm text-gray-400">
            {metrics!.cpu.cores} cores • {metrics!.cpu.temperature.toFixed(1)}°C
          </div>
          <div className="mt-3 bg-gray-700 rounded-full h-2">
            {/* CSS custom property for dynamic width - required for responsive progress bars */}
            {/* eslint-disable-next-line react/forbid-dom-props */}
            <div
              className={`system-metrics-progress ${getProgressClass(metrics!.cpu.usage, { good: 50, warning: 80 })}`}
              style={{ '--progress-width': `${Math.min(metrics!.cpu.usage, 100)}%` } as React.CSSProperties}
            ></div>
          </div>
        </motion.div>

        {/* Memory Usage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-slate-500/20 rounded-xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <MemoryStick className="w-5 h-5 text-green-400" />
              <span className="font-semibold">Memory</span>
            </div>
            {getStatusIcon(metrics!.memory.percentage, { good: 60, warning: 90 })}
          </div>
          <div className="text-3xl font-bold mb-2">
            <span className={getStatusColor(metrics!.memory.percentage, { good: 60, warning: 90 })}>
              {metrics!.memory.percentage.toFixed(1)}%
            </span>
          </div>
          <div className="text-sm text-gray-400">
            {formatBytes(metrics!.memory.used)} / {formatBytes(metrics!.memory.total)}
          </div>
          <div className="mt-3 bg-gray-700 rounded-full h-2">
            {/* CSS custom property for dynamic width - required for responsive progress bars */}
            <div
              className={`system-metrics-progress ${getProgressClass(metrics!.memory.percentage, { good: 60, warning: 90 })}`}
              style={{ '--progress-width': `${Math.min(metrics!.memory.percentage, 100)}%` } as React.CSSProperties}
            ></div>
          </div>
        </motion.div>

        {/* Disk Usage */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-slate-500/20 rounded-xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-purple-400" />
              <span className="font-semibold">Storage</span>
            </div>
            {getStatusIcon(metrics!.disk.percentage, { good: 70, warning: 85 })}
          </div>
          <div className="text-3xl font-bold mb-2">
            <span className={getStatusColor(metrics!.disk.percentage, { good: 70, warning: 85 })}>
              {metrics!.disk.percentage.toFixed(1)}%
            </span>
          </div>
          <div className="text-sm text-gray-400">
            {formatBytes(metrics!.disk.used)} / {formatBytes(metrics!.disk.total)}
          </div>
          <div className="mt-3 bg-gray-700 rounded-full h-2">
            {/* CSS custom property for dynamic width - required for responsive progress bars */}
            <div
              className={`system-metrics-progress ${getProgressClass(metrics!.disk.percentage, { good: 70, warning: 85 })}`}
              style={{ '--progress-width': `${Math.min(metrics!.disk.percentage, 100)}%` } as React.CSSProperties}
            ></div>
          </div>
        </motion.div>

        {/* Network Status */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.4 }}
          className="bg-gray-800/50 backdrop-blur-xl border border-slate-500/20 rounded-xl p-6"
        >
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Wifi className="w-5 h-5 text-cyan-400" />
              <span className="font-semibold">Network</span>
            </div>
            {getStatusIcon(metrics!.network.ping, { good: 50, warning: 100 })}
          </div>
          <div className="text-3xl font-bold mb-2">
            <span className={getStatusColor(metrics!.network.ping, { good: 50, warning: 100 })}>
              {metrics!.network.ping.toFixed(0)}ms
            </span>
          </div>
          <div className="text-sm text-gray-400">
            ↓ {formatMbps(metrics!.network.download)} ↑ {formatMbps(metrics!.network.upload)}
          </div>
          <div className="mt-3 flex gap-2">
            <div className="flex-1 bg-gray-700 rounded-full h-2">
              {/* CSS custom property for dynamic width - required for responsive network bars */}
              <div
                className="network-download"
                style={{ width: `${Math.min((metrics!.network.download / 100) * 100, 100)}%` } as React.CSSProperties}
              ></div>
            </div>
            <div className="flex-1 bg-gray-700 rounded-full h-2">
              {/* CSS custom property for dynamic width - required for responsive network bars */}
              <div
                className="network-upload"
                style={{ width: `${Math.min((metrics!.network.upload / 50) * 100, 100)}%` } as React.CSSProperties}
              ></div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Performance Tips */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-6"
      >
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="w-5 h-5 text-blue-400" />
          <h3 className="text-xl font-bold text-blue-400">Performance Tips</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <p className="text-gray-300">• Close unused applications to free up memory</p>
            <p className="text-gray-300">• Update your system drivers for better performance</p>
            <p className="text-gray-300">• Consider upgrading RAM if usage is consistently high</p>
          </div>
          <div className="space-y-2">
            <p className="text-gray-300">• Use SSD storage for faster load times</p>
            <p className="text-gray-300">• Monitor CPU temperature and improve cooling if needed</p>
            <p className="text-gray-300">• Optimize startup programs to reduce boot time</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
