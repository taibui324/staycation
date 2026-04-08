import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { User } from 'lucide-react'
import { Sidebar, MobileTabBar } from './Sidebar'
import { useAuth } from '@/contexts/AuthContext'

const TITLES: Record<string, string> = {
  '/':          'Dashboard',
  '/board':     'Board',
  '/channels/connect': 'Connect Channels',
  '/revenue':   'Revenue Summary',
  '/settings':  'Settings',
}

function PageTitle() {
  const location = useLocation()
  const title = TITLES[location.pathname] ?? 'Staycation'
  return (
    <h1 className="text-xl font-semibold text-gray-800 truncate">{title}</h1>
  )
}

export function AppLayout() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const { profile } = useAuth()

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed(v => !v)}
      />

      {/* Main column */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Top nav */}
        <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 shrink-0">
          <PageTitle />
          <div className="flex items-center gap-3">
            {profile?.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={profile.full_name}
                className="w-8 h-8 rounded-full object-cover"
              />
            ) : (
              <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center">
                <User className="w-4 h-4 text-gray-500" />
              </div>
            )}
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-6 pb-20 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <MobileTabBar />
    </div>
  )
}
