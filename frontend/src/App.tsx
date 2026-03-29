import React from 'react'
import { Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import SystemOptimizer from './pages/SystemOptimizer'
import NetworkOptimizer from './pages/NetworkOptimizer'
import GraphicsTuner from './pages/GraphicsTuner'
import GameProfiles from './pages/GameProfiles'
import CommunityHub from './pages/CommunityHub'
import Settings from './pages/Settings'
import SystemMonitoring from './pages/SystemMonitoring'
import Tweaks from './pages/Tweaks'
import FpsOverlay from './components/FpsOverlay'
import AppInitializer from './components/AppInitializer'
import BackupManager from './components/BackupManager'
import AIAssistant from './pages/AIAssistant'

function AppContent() {
  return (
    <>
      <div>
        <Layout>
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/system" element={<SystemOptimizer />} />
            <Route path="/network" element={<NetworkOptimizer />} />
            <Route path="/graphics" element={<GraphicsTuner />} />
            <Route path="/games" element={<GameProfiles />} />
            <Route path="/community" element={<CommunityHub />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/tweaks" element={<Tweaks />} />
            <Route path="/monitoring" element={<SystemMonitoring />} />
            <Route path="/backup" element={<BackupManager />} />
            <Route path="/ai" element={<AIAssistant />} />
          </Routes>
        </Layout>
        <Toaster position="bottom-right" />
      </div>

  {/* FPS Overlay - Rendered outside main app layout */}
  <FpsOverlay />
    </>
  )
}

function App() {
  return (
    <AppInitializer>
      <AppContent />
    </AppInitializer>
  )
}

export default App
