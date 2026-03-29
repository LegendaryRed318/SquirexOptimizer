import React from 'react'
import Sidebar from './Sidebar'

interface LayoutProps {
  children: React.ReactNode
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  return (
    <div className="flex h-screen backdrop-blur-sm">
      <Sidebar />
      <div className="flex-1 overflow-y-auto relative">
        <div className="p-6">
          {children}
        </div>
      </div>
    </div>
  )
}

export default Layout
