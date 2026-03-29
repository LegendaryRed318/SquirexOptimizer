import { Link, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  LayoutDashboard,
  Cpu,
  Wifi,
  Monitor,
  Gamepad2,
  Users,
  Settings,
  Activity,
  Zap,
  Bot
} from 'lucide-react'

import '../styles/sidebar.css'

const menuItems = [
  { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
  { path: '/system', icon: Cpu, label: 'System' },
  { path: '/network', icon: Wifi, label: 'Network' },
  { path: '/graphics', icon: Monitor, label: 'Graphics' },
  { path: '/games', icon: Gamepad2, label: 'Games' },
  { path: '/tweaks', icon: Zap, label: 'Tweaks' },
  { path: '/monitoring', icon: Activity, label: 'Monitoring' },
  { path: '/ai', icon: Bot, label: 'AI Assistant' },
  { path: '/community', icon: Users, label: 'Community' },
  { path: '/settings', icon: Settings, label: 'Settings' },
]

export default function Sidebar() {
  const location = useLocation()

  return (
    <div className="w-64 bg-gray-900 border-r border-gray-800 flex flex-col">
      {/* Animated Logo */}
      <div className="p-6 border-b border-gray-800">
        <motion.div
          className="flex items-center gap-3"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <div className="relative">
            {/* Enhanced Animated Logo Container */}
            <div className="relative overflow-hidden">
              <svg
                width="48"
                height="48"
                viewBox="0 0 48 48"
                className="drop-shadow-2xl"
                dangerouslySetInnerHTML={{
                  __html: `
                    <svg width="48" height="48" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <!-- Ultra-bright gradients -->
                        <linearGradient id="sidebarLogoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" style="stop-color:#00ccff;stop-opacity:1" />
                          <stop offset="25%" style="stop-color:#00aaff;stop-opacity:1" />
                          <stop offset="50%" style="stop-color:#0088ff;stop-opacity:1" />
                          <stop offset="75%" style="stop-color:#0066ff;stop-opacity:1" />
                          <stop offset="100%" style="stop-color:#0044ff;stop-opacity:1" />
                        </linearGradient>

                        <!-- Maximum brightness glow filter -->
                        <filter id="sidebarLogoGlow" x="-100%" y="-100%" width="300%" height="300%">
                          <feGaussianBlur stdDeviation="2.8" result="coloredBlur"/>
                          <feMerge>
                            <feMergeNode in="coloredBlur"/>
                            <feMergeNode in="SourceGraphic"/>
                          </feMerge>
                        </filter>

                        <!-- Intense outer glow -->
                        <filter id="outerGlow" x="-150%" y="-150%" width="400%" height="400%">
                          <feGaussianBlur stdDeviation="5" result="coloredBlur"/>
                          <feMerge>
                            <feMergeNode in="coloredBlur"/>
                            <feMergeNode in="SourceGraphic"/>
                          </feMerge>
                        </filter>

                        <!-- Ultra-bright light gradient -->
                        <radialGradient id="lightGradient" cx="50%" cy="50%" r="70%">
                          <stop offset="0%" style="stop-color:#ffffff;stop-opacity:0.7" />
                          <stop offset="20%" style="stop-color:#ccffff;stop-opacity:0.6" />
                          <stop offset="40%" style="stop-color:#99ffff;stop-opacity:0.5" />
                          <stop offset="60%" style="stop-color:#66ffff;stop-opacity:0.4" />
                          <stop offset="80%" style="stop-color:#33ffff;stop-opacity:0.2" />
                          <stop offset="100%" style="stop-color:#000000;stop-opacity:0.1" />
                        </radialGradient>

                        <!-- High-intensity particle gradient -->
                        <radialGradient id="particleGradient" cx="50%" cy="50%" r="50%">
                          <stop offset="0%" style="stop-color:#ffffff;stop-opacity:0.9" />
                          <stop offset="50%" style="stop-color:#00ccff;stop-opacity:0.8" />
                          <stop offset="100%" style="stop-color:#0088ff;stop-opacity:0.6" />
                        </radialGradient>
                      </defs>

                      <!-- Ultra-bright background light -->
                      <circle cx="24" cy="24" r="22" fill="url(#lightGradient)" opacity="0.6">
                        <animate attributeName="opacity" values="0.4;0.8;0.4" dur="3s" repeatCount="indefinite"/>
                        <animate attributeName="r" values="20;26;20" dur="5s" repeatCount="indefinite"/>
                      </circle>

                      <!-- Glowing orbs instead of big circle -->
                      <g opacity="0.7">
                        <!-- Top orb -->
                        <circle cx="24" cy="8" r="3" fill="url(#particleGradient)" filter="url(#outerGlow)">
                          <animate attributeName="r" values="2;4;2" dur="2s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="0.5;0.9;0.5" dur="2.5s" repeatCount="indefinite"/>
                        </circle>

                        <!-- Bottom orb -->
                        <circle cx="24" cy="40" r="3" fill="url(#particleGradient)" filter="url(#outerGlow)">
                          <animate attributeName="r" values="4;2;4" dur="2s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="0.9;0.5;0.9" dur="2.5s" repeatCount="indefinite"/>
                        </circle>

                        <!-- Left orb -->
                        <circle cx="8" cy="24" r="2.5" fill="url(#particleGradient)" filter="url(#outerGlow)">
                          <animate attributeName="r" values="2;3.5;2" dur="2.2s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="0.4;0.8;0.4" dur="2.8s" repeatCount="indefinite"/>
                        </circle>

                        <!-- Right orb -->
                        <circle cx="40" cy="24" r="2.5" fill="url(#particleGradient)" filter="url(#outerGlow)">
                          <animate attributeName="r" values="3.5;2;3.5" dur="2.2s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="0.8;0.4;0.8" dur="2.8s" repeatCount="indefinite"/>
                        </circle>

                        <!-- Center orb -->
                        <circle cx="24" cy="24" r="4" fill="url(#sidebarLogoGradient)" filter="url(#sidebarLogoGlow)">
                          <animate attributeName="r" values="3;5.5;3" dur="1.8s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite"/>
                        </circle>
                      </g>
                      <g opacity="0.8">
                        <!-- Ultra-fast bright particles -->
                        <circle cx="8" cy="8" r="1.2" fill="url(#particleGradient)">
                          <animate attributeName="opacity" values="0.3;0.9;0.3" dur="1s" repeatCount="indefinite"/>
                          <animateMotion dur="3s" repeatCount="indefinite">
                            <path d="M 0,0 Q 20,-12 40,0 T 80,0"/>
                          </animateMotion>
                        </circle>
                        <circle cx="40" cy="8" r="1.2" fill="url(#particleGradient)">
                          <animate attributeName="opacity" values="0.9;0.3;0.9" dur="1s" repeatCount="indefinite"/>
                          <animateMotion dur="3s" repeatCount="indefinite">
                            <path d="M 0,0 Q -20,-12 -40,0 T -80,0"/>
                          </animateMotion>
                        </circle>

                        <!-- Bright medium particles -->
                        <circle cx="8" cy="40" r="1.5" fill="url(#particleGradient)">
                          <animate attributeName="opacity" values="0.5;0.9;0.5" dur="2s" repeatCount="indefinite"/>
                          <animateMotion dur="6s" repeatCount="indefinite">
                            <path d="M 0,0 Q 16,16 32,0 T 64,0"/>
                          </animateMotion>
                        </circle>
                        <circle cx="40" cy="40" r="1.5" fill="url(#particleGradient)">
                          <animate attributeName="opacity" values="0.9;0.5;0.9" dur="2s" repeatCount="indefinite"/>
                          <animateMotion dur="6s" repeatCount="indefinite">
                            <path d="M 0,0 Q -16,16 -32,0 T -64,0"/>
                          </animateMotion>
                        </circle>

                        <!-- Intense orbital particles -->
                        <circle cx="24" cy="12" r="1" fill="url(#particleGradient)">
                          <animate attributeName="opacity" values="0.4;0.9;0.4" dur="2.5s" repeatCount="indefinite"/>
                          <animateMotion dur="8s" repeatCount="indefinite">
                            <path d="M 0,0 Q 0,-28 0,-56 Q 28,0 56,0 Q 0,28 0,56 Q -28,0 -56,0 Q 0,-28 0,0"/>
                          </animateMotion>
                        </circle>
                        <circle cx="24" cy="36" r="1" fill="url(#particleGradient)">
                          <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2.5s" repeatCount="indefinite"/>
                          <animateMotion dur="8s" repeatCount="indefinite">
                            <path d="M 0,0 Q 0,28 0,56 Q -28,0 -56,0 Q 0,-28 0,-56 Q 28,0 56,0 Q 0,28 0,0"/>
                          </animateMotion>
                        </circle>
                      </g>

                      <!-- Main X with knight helmet -->
                      <g transform="translate(24, 24)">
                        <!-- Left arm of X - cleaner diagonal -->
                        <path d="M -12 -12 L -3 0 L -12 12"
                              fill="none" stroke="url(#sidebarLogoGradient)" stroke-width="4" stroke-linecap="round" filter="url(#sidebarLogoGlow)">
                          <animateTransform attributeName="transform" type="scale" values="1;1.15;1" dur="2s" repeatCount="indefinite"/>
                          <animate attributeName="stroke-width" values="3;6;3" dur="2.5s" repeatCount="indefinite"/>
                        </path>

                        <!-- Right arm of X - cleaner diagonal -->
                        <path d="M 12 -12 L 3 0 L 12 12"
                              fill="none" stroke="url(#sidebarLogoGradient)" stroke-width="4" stroke-linecap="round" filter="url(#sidebarLogoGlow)">
                          <animateTransform attributeName="transform" type="scale" values="1.15;1;1.15" dur="2s" repeatCount="indefinite"/>
                          <animate attributeName="stroke-width" values="6;3;6" dur="2.5s" repeatCount="indefinite"/>
                        </path>

                        <!-- Center connection point -->
                        <circle cx="0" cy="0" r="3" fill="url(#sidebarLogoGradient)" filter="url(#sidebarLogoGlow)">
                          <animate attributeName="r" values="2.5;4.5;2.5" dur="1.5s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="0.9;1;0.9" dur="1.8s" repeatCount="indefinite"/>
                        </circle>

                        <!-- Knight helmet visor opening in negative space -->
                        <ellipse cx="0" cy="-2" rx="12" ry="8" fill="none" stroke="url(#sidebarLogoGradient)" stroke-width="2" opacity="0.9">
                          <animate attributeName="opacity" values="0.7;1;0.7" dur="3s" repeatCount="indefinite"/>
                          <animate attributeName="rx" values="10;14;10" dur="3.5s" repeatCount="indefinite"/>
                        </ellipse>

                        <!-- Helmet top ridge -->
                        <path d="M -10 -10 Q 0 -12 10 -10" fill="none" stroke="url(#sidebarLogoGradient)" stroke-width="2" opacity="0.8">
                          <animate attributeName="opacity" values="0.6;1;0.6" dur="2s" repeatCount="indefinite"/>
                        </path>

                        <!-- Helmet side details -->
                        <g stroke="url(#sidebarLogoGradient)" stroke-width="1.5" opacity="0.7">
                          <line x1="-18" y1="-5" x2="-14" y2="-5">
                            <animate attributeName="opacity" values="0.4;0.9;0.4" dur="2.5s" repeatCount="indefinite"/>
                          </line>
                          <line x1="-18" y1="-1" x2="-14" y2="-1">
                            <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2.5s" repeatCount="indefinite"/>
                          </line>
                          <line x1="-18" y1="3" x2="-14" y2="3">
                            <animate attributeName="opacity" values="0.4;0.9;0.4" dur="2.5s" repeatCount="indefinite"/>
                          </line>
                          <line x1="-18" y1="7" x2="-14" y2="7">
                            <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2.5s" repeatCount="indefinite"/>
                          </line>
                          <line x1="18" y1="-5" x2="14" y2="-5">
                            <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2.5s" repeatCount="indefinite"/>
                          </line>
                          <line x1="18" y1="-1" x2="14" y2="-1">
                            <animate attributeName="opacity" values="0.4;0.9;0.4" dur="2.5s" repeatCount="indefinite"/>
                          </line>
                          <line x1="18" y1="3" x2="14" y2="3">
                            <animate attributeName="opacity" values="0.9;0.4;0.9" dur="2.5s" repeatCount="indefinite"/>
                          </line>
                          <line x1="18" y1="7" x2="14" y2="7">
                            <animate attributeName="opacity" values="0.4;0.9;0.4" dur="2.5s" repeatCount="indefinite"/>
                          </line>
                        </g>
                      </g>

                      <!-- Maximum brightness corner indicators -->
                      <g opacity="0.9">
                        <circle cx="6" cy="6" r="2" fill="#ffffff" filter="url(#outerGlow)">
                          <animate attributeName="r" values="1.5;2.8;1.5" dur="1.8s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite"/>
                        </circle>
                        <circle cx="42" cy="6" r="2" fill="#00ccff" filter="url(#outerGlow)">
                          <animate attributeName="r" values="2.8;1.5;2.8" dur="1.8s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="1;0.7;1" dur="2s" repeatCount="indefinite"/>
                        </circle>
                        <circle cx="6" cy="42" r="2" fill="#ffffff" filter="url(#outerGlow)">
                          <animate attributeName="r" values="1.5;2.8;1.5" dur="1.8s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="0.7;1;0.7" dur="2s" repeatCount="indefinite"/>
                        </circle>
                        <circle cx="42" cy="42" r="2" fill="#00ccff" filter="url(#outerGlow)">
                          <animate attributeName="r" values="2.8;1.5;2.8" dur="1.8s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="1;0.7;1" dur="2s" repeatCount="indefinite"/>
                        </circle>
                      </g>

                      <!-- Ultra-intense energy waves -->
                      <g opacity="0.5">
                        <circle cx="24" cy="24" r="18" fill="none" stroke="#ffffff" stroke-width="1">
                          <animate attributeName="r" values="16;24;16" dur="2.5s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="0.3;0.7;0.3" dur="2.5s" repeatCount="indefinite"/>
                        </circle>
                        <circle cx="24" cy="24" r="22" fill="none" stroke="#00ccff" stroke-width="0.8">
                          <animate attributeName="r" values="20;28;20" dur="2.5s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="0.7;0.3;0.7" dur="2.5s" repeatCount="indefinite"/>
                        </circle>
                        <circle cx="24" cy="24" r="26" fill="none" stroke="#66ccff" stroke-width="0.6">
                          <animate attributeName="r" values="24;32;24" dur="2.5s" repeatCount="indefinite"/>
                          <animate attributeName="opacity" values="0.4;0.2;0.4" dur="2.5s" repeatCount="indefinite"/>
                        </circle>
                      </g>
                    </svg>
                  `
                }}
              />

              {/* Maximum brightness visual effects */}
              <div className="absolute inset-0 rounded-full bg-gradient-radial from-white/50 via-cyan-300/40 to-cyan-400/25 animate-pulse"></div>

              {/* Multiple ultra-bright rotating elements */}
              <div className="absolute inset-0 rounded-full border-3 border-cyan-300/50 animate-spin sidebar-ring-animation-fast"></div>
              <div className="absolute inset-0 rounded-full border-2 border-cyan-200/40 animate-spin sidebar-ring-animation-medium"></div>
              <div className="absolute inset-0 rounded-full border border-white/30 animate-spin sidebar-ring-animation-slow"></div>

              {/* Ultra-bright dynamic light beams */}
              <div className="absolute inset-0">
                <div className="absolute top-0 left-1/2 w-1.5 h-full bg-gradient-to-b from-white/90 via-cyan-300/70 to-cyan-400/50 transform -translate-x-1/2 sidebar-beam-animation"></div>
                <div className="absolute top-1/2 left-0 w-full h-1.5 bg-gradient-to-r from-white/90 via-cyan-300/70 to-cyan-400/50 transform -translate-y-1/2 sidebar-beam-animation-delayed"></div>
                <div className="absolute top-0 left-0 w-0.8 h-full bg-gradient-to-b from-cyan-200/80 to-cyan-300/60 sidebar-beam-animation-fast"></div>
                <div className="absolute top-0 right-0 w-0.8 h-full bg-gradient-to-b from-cyan-200/80 to-cyan-300/60 sidebar-beam-animation-slow"></div>
              </div>
            </div>
          </div>

          <div className="flex-1">
            <h1 className="text-lg font-bold bg-gradient-to-r from-cyan-200 via-white to-cyan-200 bg-clip-text text-transparent sidebar-logo-animation">
              SQUIRE X
            </h1>
            <p className="text-xs text-cyan-100/90 sidebar-subtitle-animation">
              Optimizer OS
            </p>
          </div>
        </motion.div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon
          const isActive = location.pathname === item.path
          
          return (
            <Link key={item.path} to={item.path}>
              <motion.div
                whileHover={{ scale: 1.02, x: 4 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 border border-cyan-500/30'
                    : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="font-medium">{item.label}</span>
              </motion.div>
            </Link>
          )
        })}
      </nav>

      {/* Footer */}
      <div className="p-4 border-t border-gray-800">
        <div className="bg-gray-800 rounded-xl p-3">
          <p className="text-xs text-gray-400">Version 1.0.0</p>
          <p className="text-xs text-gray-500 mt-1">Made with ❤️ by Squire Team</p>
        </div>
      </div>
    </div>
  )
}
