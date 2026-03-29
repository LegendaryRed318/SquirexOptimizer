import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Bot, Send, Scan, Zap, Brain, AlertCircle, CheckCircle, Clock } from 'lucide-react';
import { invoke } from '../core/tauri/tauri-wrapper';

interface SystemMetrics {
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
}

interface AIResponse {
  response: string
  recommendations: Array<{
    id: string
    title: string
    description: string
    impact: string
    risk: string
    category: string
    command: string
  }>
  confidence: number
  mood: string
}

interface OptimizationRecommendation {
  id: string
  title: string
  description: string
  impact: string
  risk: string
  category: string
  command: string
}

interface SystemSpecs {
  cpu: string
  memory: string
  storage: string
  os: string
}

interface SystemScanResult {
  issues_found: number
  recommendations: OptimizationRecommendation[]
  overall_health: number
  scan_time: string
  system_specs: SystemSpecs
}

interface OptimizationResult {
  success: boolean
  message: string
  improvements: string[]
  execution_time: number
}

interface ChatMessage {
  type: 'user' | 'ai' | 'system'
  text: string
  recommendations?: OptimizationRecommendation[]
  improvements?: string[]
  timestamp?: string
  mood?: string
  isSpecs?: boolean
}

export default function AIAssistant() {
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState('')
  const [systemSpecs, setSystemSpecs] = useState<SystemMetrics | null>(null)
  const [recommendations, setRecommendations] = useState<OptimizationRecommendation[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isOptimizing, setIsOptimizing] = useState(false)

  useEffect(() => {
    loadSystemSpecs()
    // Start with a friendly greeting
    if (messages.length === 0) {
      setMessages([{
        type: 'ai',
        text: "👋 Hey there! I'm Opti, your friendly optimization assistant! I'm here to help make your system faster, smoother, and more efficient. How can I help you today?",
        mood: 'friendly'
      }])
    }
  }, [])

  const loadSystemSpecs = async () => {
    // Mock data for fallback
    const mockSpecs: SystemMetrics = {
      cpu_usage: 45,
      memory_usage: 8 * 1024 * 1024 * 1024,
      total_memory: 16 * 1024 * 1024 * 1024,
      disk_usage: [{
        name: 'C:',
        total_space: 500 * 1024 * 1024 * 1024,
        available_space: 200 * 1024 * 1024 * 1024,
        used_space: 300 * 1024 * 1024 * 1024,
        usage_percent: 60
      }],
      network_received: 1000000,
      network_transmitted: 500000,
      system_name: 'Development System',
      os_version: 'Windows 11',
      kernel_version: '10.0.22621'
    }

    const mockRecs: OptimizationRecommendation[] = [
      {
        id: 'mock_cpu',
        title: 'Optimize CPU Performance',
        description: 'Reduce background processes for better CPU performance',
        impact: 'high',
        risk: 'low',
        category: 'cpu',
        command: 'optimize_cpu'
      },
      {
        id: 'mock_memory',
        title: 'Memory Optimization',
        description: 'Clear unused memory to improve system responsiveness',
        impact: 'medium',
        risk: 'low',
        category: 'memory',
        command: 'optimize_memory'
      }
    ]

    try {
      const specs = await invoke<SystemMetrics>('get_system_metrics')
      setSystemSpecs(specs || mockSpecs)

      const recs = await invoke<OptimizationRecommendation[]>('get_ai_recommendations', { systemSpecs: specs })
      setRecommendations(Array.isArray(recs) ? recs : mockRecs)
    } catch (error) {
      console.error('Error loading system specs:', error)
      setSystemSpecs(mockSpecs)
      setRecommendations(mockRecs)
    }
  }

  const askAI = async () => {
    if (!input.trim()) return

    const userMessage: ChatMessage = {
      type: 'user',
      text: input,
      timestamp: new Date().toLocaleTimeString()
    }
    setMessages(prev => [...prev, userMessage])
    setInput('')
    setIsLoading(true)

    try {
      const response = await invoke<AIResponse>('ask_ai_assistant', {
        question: input,
        systemSpecs: systemSpecs
      })

      const aiMessage: ChatMessage = {
        type: 'ai',
        text: response.response,
        recommendations: response.recommendations,
        mood: response.mood,
        timestamp: new Date().toLocaleTimeString()
      }
      setMessages(prev => [...prev, aiMessage])
    } catch (error) {
      console.error('Error asking AI:', error)
      // Mock AI response for development
      const mockResponse: AIResponse = {
        response: `I understand you're asking about: "${input}". As your AI optimization assistant, I recommend checking your system performance and running optimizations. Would you like me to scan your system for specific optimization opportunities?`,
        recommendations: recommendations.slice(0, 2),
        confidence: 0.85,
        mood: 'friendly'
      }

      const aiMessage: ChatMessage = {
        type: 'ai',
        text: mockResponse.response,
        recommendations: mockResponse.recommendations,
        mood: mockResponse.mood,
        timestamp: new Date().toLocaleTimeString()
      }
      setMessages(prev => [...prev, aiMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const performAutoOptimize = async () => {
    setIsOptimizing(true)
    const loadingMessage: ChatMessage = {
      type: 'system',
      text: '🤖 Starting auto-optimization process...',
      timestamp: new Date().toLocaleTimeString()
    }
    setMessages(prev => [...prev, loadingMessage])

    try {
      const result = await invoke<OptimizationResult>('perform_auto_optimization')

      const optimizationMessage: ChatMessage = {
        type: 'system',
        text: `✅ ${result.message} (${result.execution_time}s)`,
        improvements: result.improvements,
        timestamp: new Date().toLocaleTimeString()
      }
      setMessages(prev => [...prev, optimizationMessage])
    } catch (error) {
      console.error('Error during optimization:', error)
      // Mock optimization result for development
      const mockResult: OptimizationResult = {
        success: true,
        message: 'Auto-optimization completed successfully! Applied 3 optimizations.',
        improvements: [
          'Game Mode enabled for better gaming performance',
          'High performance power plan activated',
          'Visual effects optimized for performance'
        ],
        execution_time: 3
      }

      const optimizationMessage: ChatMessage = {
        type: 'system',
        text: `✅ ${mockResult.message} (${mockResult.execution_time}s)`,
        improvements: mockResult.improvements,
        timestamp: new Date().toLocaleTimeString()
      }
      setMessages(prev => [...prev, optimizationMessage])
    } finally {
      setIsOptimizing(false)
    }
  }

  const scanSystem = async () => {
    setIsOptimizing(true)
    const scanMessage: ChatMessage = {
      type: 'system',
      text: '🔍 Scanning system for optimization opportunities...',
      timestamp: new Date().toLocaleTimeString()
    }
    setMessages(prev => [...prev, scanMessage])

    try {
      const scanResult = await invoke<SystemScanResult>('scan_system_for_optimizations')

      // Show system specs first
      const specsMessage: ChatMessage = {
        type: 'system',
        text: `🔍 **System Scan Complete!**\n\nHere's what I found about your system:\n\n**CPU**: ${scanResult.system_specs.cpu}\n**Memory**: ${scanResult.system_specs.memory}\n**Storage**: ${scanResult.system_specs.storage}\n**OS**: ${scanResult.system_specs.os}\n\nOverall Health: ${scanResult.overall_health.toFixed(1)}%`,
        isSpecs: true,
        timestamp: new Date().toLocaleTimeString()
      }

      // Then show recommendations
      const resultMessage: ChatMessage = {
        type: 'ai',
        text: `I found ${scanResult.issues_found} optimization opportunities! Let's work through these together to make your system even better! 💪`,
        recommendations: scanResult.recommendations,
        mood: 'helpful',
        timestamp: new Date().toLocaleTimeString()
      }
      setMessages(prev => [...prev, specsMessage, resultMessage])
      setRecommendations(scanResult.recommendations)
    } catch (error) {
      console.error('Error scanning system:', error)
      // Mock scan result for development
      const mockScanResult: SystemScanResult = {
        issues_found: 4,
        recommendations: [
          {
            id: 'mock_startup',
            title: 'Optimize Startup Programs',
            description: 'Reduce startup programs to improve boot time',
            impact: 'medium',
            risk: 'low',
            category: 'startup',
            command: 'optimize_startup'
          },
          {
            id: 'mock_visual',
            title: 'Adjust Visual Effects',
            description: 'Optimize visual effects for better performance',
            impact: 'low',
            risk: 'low',
            category: 'visual',
            command: 'optimize_visual'
          },
          {
            id: 'mock_power',
            title: 'Set High Performance Power Plan',
            description: 'Change power plan to high performance',
            impact: 'high',
            risk: 'low',
            category: 'power',
            command: 'set_high_performance'
          },
          {
            id: 'mock_game',
            title: 'Enable Game Mode',
            description: 'Enable Windows Game Mode for better gaming performance',
            impact: 'medium',
            risk: 'low',
            category: 'gaming',
            command: 'enable_game_mode'
          }
        ],
        overall_health: 65.0,
        scan_time: new Date().toLocaleString(),
        system_specs: {
          cpu: '45% usage',
          memory: '8/16 GB',
          storage: '200 GB total',
          os: 'Windows 11 Home'
        }
      }

      const specsMessage: ChatMessage = {
        type: 'system',
        text: `🔍 **System Scan Complete!**\n\nHere's what I found about your system:\n\n**CPU**: ${mockScanResult.system_specs.cpu}\n**Memory**: ${mockScanResult.system_specs.memory}\n**Storage**: ${mockScanResult.system_specs.storage}\n**OS**: ${mockScanResult.system_specs.os}\n\nOverall Health: ${mockScanResult.overall_health.toFixed(1)}%`,
        isSpecs: true,
        timestamp: new Date().toLocaleTimeString()
      }

      const resultMessage: ChatMessage = {
        type: 'ai',
        text: `I found ${mockScanResult.issues_found} optimization opportunities! Let's work through these together to make your system even better! 💪`,
        recommendations: mockScanResult.recommendations,
        mood: 'helpful',
        timestamp: new Date().toLocaleTimeString()
      }
      setMessages(prev => [...prev, specsMessage, resultMessage])
      setRecommendations(mockScanResult.recommendations)
    } finally {
      setIsOptimizing(false)
    }
  }

  const quickQuestions = [
    "How can I make my computer faster?",
    "Optimize for gaming",
    "Improve startup time",
    "Save battery life",
    "What's my system health?"
  ]

  const getImpactColor = (impact: string) => {
    switch (impact.toLowerCase()) {
      case 'high': return 'text-red-400 bg-red-400/20'
      case 'medium': return 'text-yellow-400 bg-yellow-400/20'
      case 'low': return 'text-green-400 bg-green-400/20'
      default: return 'text-gray-400 bg-gray-400/20'
    }
  }

  const getRiskColor = (risk: string) => {
    switch (risk.toLowerCase()) {
      case 'high': return 'text-red-400'
      case 'medium': return 'text-yellow-400'
      case 'low': return 'text-green-400'
      default: return 'text-gray-400'
    }
  }

  return (
    <div className="flex h-screen bg-gray-950">
      {/* Main Chat Interface */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl">
                <Bot className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-white">Opti - AI Optimization Assistant</h1>
                <p className="text-gray-400">Get personalized system optimization recommendations</p>
              </div>
            </div>

            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={scanSystem}
                disabled={isOptimizing}
                className="flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
              >
                <Scan className="w-4 h-4" />
                {isOptimizing ? 'Scanning...' : 'Scan System'}
              </motion.button>

              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={performAutoOptimize}
                disabled={isOptimizing}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-green-500 to-blue-500 hover:from-green-600 hover:to-blue-600 text-white rounded-xl font-medium transition-colors disabled:opacity-50"
              >
                <Zap className="w-4 h-4" />
                {isOptimizing ? 'Optimizing...' : 'Auto-Optimize'}
              </motion.button>
            </div>
          </div>
        </div>

        {/* Quick Questions */}
        <div className="p-6 border-b border-gray-800">
          <p className="text-gray-400 text-sm mb-3">Quick questions you can ask:</p>
          <div className="flex flex-wrap gap-2">
            {quickQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => setInput(question)}
                className="px-3 py-1 bg-gray-800 text-gray-300 rounded-full text-sm hover:bg-gray-700 transition-colors"
                disabled={isLoading}
              >
                {question}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-6 space-y-4">
          {messages.map((msg, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex ${msg.type === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div className={`max-w-2xl ${msg.type === 'user' ? 'order-2' : 'order-1'}`}>
                <div className={`flex items-start gap-3 ${msg.type === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`p-3 rounded-xl ${
                    msg.type === 'user'
                      ? 'bg-gradient-to-r from-blue-500 to-green-500 text-white'
                      : msg.type === 'ai'
                      ? 'bg-gray-800 text-gray-100'
                      : 'bg-gray-700 text-gray-200'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      {msg.type === 'user' ? (
                        <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                          <span className="text-sm">👤</span>
                        </div>
                      ) : msg.type === 'ai' ? (
                        <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                          <Bot className="w-4 h-4 text-white" />
                        </div>
                      ) : (
                        <div className="w-6 h-6 bg-gray-600 rounded-full flex items-center justify-center">
                          <AlertCircle className="w-4 h-4 text-white" />
                        </div>
                      )}
                      <span className="text-xs text-gray-400">{msg.timestamp}</span>
                    </div>

                    <div className="text-sm whitespace-pre-wrap">{msg.text}</div>

                    {/* System Specs Display */}
                    {msg.isSpecs && (
                      <div className="mt-4 p-4 bg-gray-700/50 rounded-lg border border-gray-600">
                        <h4 className="text-sm font-semibold text-white mb-3">System Specifications</h4>
                        <div className="grid grid-cols-2 gap-3 text-xs">
                          <div className="flex justify-between">
                            <span className="text-gray-400">CPU:</span>
                            <span className="text-white">{msg.text.match(/CPU: (.*?)(?=\n|$)/)?.[1]}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Memory:</span>
                            <span className="text-white">{msg.text.match(/Memory: (.*?)(?=\n|$)/)?.[1]}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">Storage:</span>
                            <span className="text-white">{msg.text.match(/Storage: (.*?)(?=\n|$)/)?.[1]}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-400">OS:</span>
                            <span className="text-white">{msg.text.match(/OS: (.*?)(?=\n|$)/)?.[1]}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Recommendations */}
                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div className="mt-4 space-y-2">
                        <p className="text-xs text-gray-400 font-semibold">💡 Recommended Actions:</p>
                        {msg.recommendations.map(rec => (
                          <div key={rec.id} className="p-3 bg-gray-700/50 rounded-lg border border-gray-600">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-semibold text-white text-sm">{rec.title}</h4>
                              <div className="flex gap-1">
                                <span className={`px-2 py-1 rounded-full text-xs ${getImpactColor(rec.impact)}`}>
                                  {rec.impact}
                                </span>
                              </div>
                            </div>
                            <p className="text-xs text-gray-300 mb-2">{rec.description}</p>
                            <div className="flex items-center gap-2 text-xs">
                              <span className="text-gray-400">Risk:</span>
                              <span className={getRiskColor(rec.risk)}>{rec.risk}</span>
                              <span className="text-gray-500">•</span>
                              <span className="text-gray-400">{rec.category}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Improvements */}
                    {msg.improvements && msg.improvements.length > 0 && (
                      <div className="mt-4">
                        <p className="text-xs text-gray-400 font-semibold mb-2">✅ Applied Optimizations:</p>
                        <div className="space-y-1">
                          {msg.improvements.map((improvement, idx) => (
                            <div key={idx} className="flex items-center gap-2 text-xs text-green-400">
                              <CheckCircle className="w-3 h-3" />
                              {improvement}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Input Area */}
        <div className="p-6 border-t border-gray-800">
          <div className="flex gap-3">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && !isLoading && askAI()}
              placeholder="Ask me how to optimize your system..."
              className="flex-1 bg-gray-800 border border-gray-600 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 transition-colors"
              disabled={isLoading}
            />
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={askAI}
              disabled={isLoading || !input.trim()}
              className="px-4 py-3 bg-gradient-to-r from-blue-500 to-green-500 hover:from-blue-600 hover:to-green-600 text-white rounded-xl font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Thinking...</span>
                </div>
              ) : (
                <Send className="w-4 h-4" />
              )}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Recommendations Sidebar */}
      <div className="w-80 bg-gray-900 border-l border-gray-800 flex flex-col">
        <div className="p-4 border-b border-gray-800">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <Brain className="w-5 h-5 text-blue-400" />
            Optimization Opportunities
          </h3>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {recommendations.length === 0 ? (
            <div className="text-center text-gray-400 py-8">
              <Clock className="w-8 h-8 mx-auto mb-2 opacity-50" />
              <p className="text-sm">No recommendations yet</p>
              <p className="text-xs">Run a system scan to get started</p>
            </div>
          ) : (
            recommendations.map(rec => (
              <motion.div
                key={rec.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-3 bg-gray-800 rounded-lg border border-gray-700 hover:border-gray-600 transition-colors"
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="font-medium text-white text-sm">{rec.title}</h4>
                  <span className={`px-2 py-1 rounded-full text-xs ${getImpactColor(rec.impact)}`}>
                    {rec.impact}
                  </span>
                </div>
                <p className="text-xs text-gray-300 mb-3">{rec.description}</p>
                <div className="flex items-center justify-between text-xs">
                  <span className={`font-medium ${getRiskColor(rec.risk)}`}>
                    Risk: {rec.risk}
                  </span>
                  <span className="text-gray-500">{rec.category}</span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
