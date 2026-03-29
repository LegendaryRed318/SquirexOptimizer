import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface PerformanceChartProps {
  data: Array<{ time: string; cpu: number; memory: number }>
  title: string
}

export default function PerformanceChart({ data, title }: PerformanceChartProps) {
  return (
    <div className="bg-gray-800/50 backdrop-blur-xl border border-gray-700 rounded-2xl p-6">
      <h3 className="text-xl font-bold mb-4 text-cyan-400">{title}</h3>
      <ResponsiveContainer width="100%" height={250}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
          <XAxis 
            dataKey="time" 
            stroke="#9CA3AF" 
            style={{ fontSize: '12px' }}
          />
          <YAxis 
            stroke="#9CA3AF" 
            style={{ fontSize: '12px' }}
            domain={[0, 100]}
          />
          <Tooltip 
            contentStyle={{ 
              backgroundColor: '#1F2937', 
              border: '1px solid #374151',
              borderRadius: '8px',
              color: '#F3F4F6'
            }}
          />
          <Line 
            type="monotone" 
            dataKey="cpu" 
            stroke="#06B6D4" 
            strokeWidth={2}
            dot={false}
            name="CPU %"
          />
          <Line 
            type="monotone" 
            dataKey="memory" 
            stroke="#10B981" 
            strokeWidth={2}
            dot={false}
            name="Memory %"
          />
        </LineChart>
      </ResponsiveContainer>
      <div className="flex gap-6 mt-4 justify-center">
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-cyan-400 rounded-full"></div>
          <span className="text-sm text-gray-400">CPU Usage</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-green-400 rounded-full"></div>
          <span className="text-sm text-gray-400">Memory Usage</span>
        </div>
      </div>
    </div>
  )
}
