import React from 'react'

export default function Logo() {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="relative">
        {/* Animated Logo SVG */}
        <svg
          width="64"
          height="64"
          viewBox="0 0 64 64"
          className="drop-shadow-lg"
          dangerouslySetInnerHTML={{
            __html: `
              <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <linearGradient id="logoGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color:#00ffff;stop-opacity:0.9" />
                    <stop offset="50%" style="stop-color:#0066ff;stop-opacity:1" />
                    <stop offset="100%" style="stop-color:#0000ff;stop-opacity:0.9" />
                  </linearGradient>
                  <filter id="logoGlow">
                    <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>

                <!-- Background circle -->
                <circle cx="32" cy="32" r="30" fill="url(#logoGradient)" filter="url(#logoGlow)" opacity="0.1"/>

                <!-- Main X with knight helmet -->
                <g transform="translate(32, 32)">
                  <!-- Left arm -->
                  <path d="M -12 -12 L -6 -6 L -6 6 L -12 12 L -18 6 L -18 -6 Z"
                        fill="url(#logoGradient)" stroke="#00ffff" stroke-width="0.5" filter="url(#logoGlow)"/>

                  <!-- Right arm -->
                  <path d="M 12 -12 L 6 -6 L 6 6 L 12 12 L 18 6 L 18 -6 Z"
                        fill="url(#logoGradient)" stroke="#00ffff" stroke-width="0.5" filter="url(#logoGlow)"/>

                  <!-- Center connection -->
                  <circle cx="0" cy="0" r="2.5" fill="url(#logoGradient)" filter="url(#logoGlow)"/>

                  <!-- Knight helmet details -->
                  <ellipse cx="0" cy="-2" rx="7" ry="4" fill="none" stroke="url(#logoGradient)" stroke-width="0.3" opacity="0.7"/>
                </g>

                <!-- Corner indicators -->
                <circle cx="8" cy="8" r="1" fill="#00ffff" opacity="0.6"/>
                <circle cx="56" cy="8" r="1" fill="#00ffff" opacity="0.6"/>
                <circle cx="8" cy="56" r="1" fill="#00ffff" opacity="0.6"/>
                <circle cx="56" cy="56" r="1" fill="#00ffff" opacity="0.6"/>
              </svg>
            `
          }}
        />

        {/* Pulse animation */}
        <div className="absolute inset-0 rounded-full bg-cyan-400/20 animate-pulse"></div>
      </div>

      <div>
        <h1 className="text-2xl font-bold bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
          SQUIRE X
        </h1>
        <p className="text-sm text-gray-400">Optimizer OS</p>
      </div>
    </div>
  )
}
