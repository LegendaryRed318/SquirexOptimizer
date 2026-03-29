import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Cpu, MemoryStick, HardDrive, Wifi, GamepadIcon } from 'lucide-react'
import { invoke } from '../core/tauri/tauri-wrapper'
import PerformanceChart from '../components/PerformanceChart'

interface SystemMetrics {
  cpu_usage: number
  memory_usage: number
  total_memory: number
  disk_usage: Array<{
    name: string
    total_space: number
    available_space: number
    used_space: number
  }>
  network_received: number
  network_transmitted: number
}

interface PerformanceData {
  time: string
  cpu: number
  memory: number
}

export default function Dashboard() {
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>(null)
  const [loading, setLoading] = useState(false)
  const [performanceData, setPerformanceData] = useState<PerformanceData[]>([
    { time: '12:00', cpu: 45, memory: 50 },
    { time: '12:01', cpu: 48, memory: 52 },
    { time: '12:02', cpu: 42, memory: 48 },
    { time: '12:03', cpu: 50, memory: 55 },
    { time: '12:04', cpu: 46, memory: 51 }
  ])
  const [dataPoints, setDataPoints] = useState(5)

  useEffect(() => {
    loadSystemMetrics()
    const interval = setInterval(loadSystemMetrics, 2000)
    return () => clearInterval(interval)
  }, [])

  const loadSystemMetrics = async () => {
    try {
      let metrics = await invoke<SystemMetrics>('get_system_metrics')

      // If Tauri isn't available (web dev), use mock data
      if (!metrics) {
        console.log('Using mock data for browser mode')
        metrics = {
          cpu_usage: 25 + Math.random() * 50,
          memory_usage: Math.floor(Math.random() * 8 * 1024 * 1024 * 1024),
          total_memory: 16 * 1024 * 1024 * 1024,
          disk_usage: [
            {
              name: 'C:',
              total_space: 500 * 1024 * 1024 * 1024,
              available_space: 200 * 1024 * 1024 * 1024,
              used_space: 300 * 1024 * 1024 * 1024
            }
          ],
          network_received: Math.floor(Math.random() * 1000000),
          network_transmitted: Math.floor(Math.random() * 1000000)
        }
      }

      setSystemMetrics(metrics)

      // Add to performance data only if we have metrics
      if (metrics) {
        const now = new Date()
        const timeStr = `${now.getHours()}:${now.getMinutes().toString().padStart(2, '0')}`
        const memoryPercent = metrics.total_memory ? ((metrics.memory_usage / metrics.total_memory) * 100) : 0
        setPerformanceData(prev => {
          const newData = [...prev, { time: timeStr, cpu: metrics.cpu_usage ?? 0, memory: memoryPercent }]
          return newData.slice(-20) // Keep last 20 data points
        })
        setDataPoints(prev => prev + 1)
      }
    } catch (error) {
      console.error('Failed to load system metrics:', error)
      // Use mock data on error
      const mockMetrics: SystemMetrics = {
        cpu_usage: 25 + Math.random() * 50,
        memory_usage: Math.floor(Math.random() * 8 * 1024 * 1024 * 1024),
        total_memory: 16 * 1024 * 1024 * 1024,
        disk_usage: [
          {
            name: 'C:',
            total_space: 500 * 1024 * 1024 * 1024,
            available_space: 200 * 1024 * 1024 * 1024,
            used_space: 300 * 1024 * 1024 * 1024
          }
        ],
        network_received: Math.floor(Math.random() * 1000000),
        network_transmitted: Math.floor(Math.random() * 1000000)
      }
      setSystemMetrics(mockMetrics)
    } finally {
      // Ensure loading state is always cleared
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-green-400 bg-clip-text text-transparent">
            System Monitor
          </h1>
          <p className="text-gray-400">Real-time system performance monitoring</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">CPU Usage</p>
              <p className="text-2xl font-bold text-white">{systemMetrics?.cpu_usage?.toFixed(1) || '0'}%</p>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <Cpu className="w-6 h-6 text-blue-400" />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Memory</p>
              <p className="text-2xl font-bold text-white">
                {systemMetrics?.total_memory
                  ? `${((systemMetrics.memory_usage / systemMetrics.total_memory) * 100).toFixed(1)}%`
                  : '0%'
                }
              </p>
              <p className="text-sm text-gray-500">
                {systemMetrics?.total_memory
                  ? `${(systemMetrics.memory_usage / 1024 / 1024 / 1024).toFixed(1)} / ${(systemMetrics.total_memory / 1024 / 1024 / 1024).toFixed(1)} GB`
                  : '0 / 0 GB'
                }
              </p>
            </div>
            <div className="p-3 bg-green-500/20 rounded-xl">
              <MemoryStick className="w-6 h-6 text-green-400" />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Storage</p>
              <p className="text-2xl font-bold text-white">
                {systemMetrics?.disk_usage && systemMetrics.disk_usage.length > 0 && systemMetrics.disk_usage[0].total_space > 0
                  ? `${((systemMetrics.disk_usage[0].used_space / systemMetrics.disk_usage[0].total_space) * 100).toFixed(1)}%`
                  : '0%'
                }
              </p>
              <p className="text-sm text-gray-500">
                {systemMetrics?.disk_usage && systemMetrics.disk_usage.length > 0 && systemMetrics.disk_usage[0].total_space > 0
                  ? `${(systemMetrics.disk_usage[0].used_space / 1024 / 1024 / 1024).toFixed(1)} / ${(systemMetrics.disk_usage[0].total_space / 1024 / 1024 / 1024).toFixed(1)} GB`
                  : '0 / 0 GB'
                }
              </p>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <HardDrive className="w-6 h-6 text-purple-400" />
            </div>
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-400 text-sm">Network</p>
              <p className="text-2xl font-bold text-white">
                {systemMetrics?.network_received !== undefined
                  ? `${(systemMetrics.network_received / 1024).toFixed(0)} KB/s`
                  : '0 KB/s'
                }
              </p>
              <p className="text-sm text-gray-500">
                {systemMetrics?.network_transmitted !== undefined
                  ? `↑ ${(systemMetrics.network_transmitted / 1024).toFixed(0)} KB/s`
                  : '↑ 0 KB/s'
                }
              </p>
            </div>
            <div className="p-3 bg-orange-500/20 rounded-xl">
              <Wifi className="w-6 h-6 text-orange-400" />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          {performanceData.length > 0 ? (
            <PerformanceChart
              data={performanceData}
              title="Real-Time Performance Monitor"
            />
          ) : (
            <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700 h-64 flex items-center justify-center">
              <p className="text-gray-400">Collecting performance data...</p>
            </div>
          )}
        </div>
        <div className="space-y-6">
          <div className="bg-gray-800 rounded-2xl p-6 border border-gray-700">
            <div className="flex items-center space-x-3 mb-4">
              <GamepadIcon className="w-6 h-6 text-green-400" />
              <h3 className="text-lg font-semibold text-white">System Status</h3>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-400">CPU Load</span>
                <span className="text-white">{systemMetrics?.cpu_usage?.toFixed(1) || '0'}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Memory Used</span>
                <span className="text-white">
                  {systemMetrics?.total_memory
                    ? `${((systemMetrics.memory_usage / systemMetrics.total_memory) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Disk Usage</span>
                <span className="text-white">
                  {systemMetrics?.disk_usage && systemMetrics.disk_usage.length > 0 && systemMetrics.disk_usage[0].total_space > 0
                    ? `${((systemMetrics.disk_usage[0].used_space / systemMetrics.disk_usage[0].total_space) * 100).toFixed(1)}%`
                    : '0%'
                  }
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Network Activity</span>
                <span className="text-white">Active</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
