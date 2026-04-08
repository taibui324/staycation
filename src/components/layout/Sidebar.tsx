import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard,
  Columns3,
  Link2,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/',         icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/board',    icon: Columns3,       label: 'Board'    },
  { to: '/channels/connect', icon: Link2,  label: 'Channels'},
  { to: '/revenue',  icon: BarChart3,      label: 'Revenue'  },
  { to: '/settings', icon: Settings,       label: 'Settings'},
]

interface SidebarProps {
  collapsed: boolean
  onToggle: () => void
  bookingCount?: number
}

export function Sidebar({ collapsed, onToggle, bookingCount = 0 }: SidebarProps) {

  return (
    <aside
      className={`
        hidden md:flex flex-col h-screen sticky top-0
        bg-white border-r border-gray-200
        transition-[width] duration-250 ease
        ${collapsed ? 'w-16' : 'w-60'}
      `}
    >
      {/* Logo */}
      <div className="flex items-center h-16 px-4 border-b border-gray-100 shrink-0">
        {!collapsed && (
          <span className="text-lg font-semibold text-gray-800 tracking-tight">
            Staycation
          </span>
        )}
        {collapsed && (
          <span className="text-xl font-bold text-rausch">S</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        <ul className="space-y-1 px-2">
          {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={to === '/'}
                className={({ isActive }) => `
                  flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium
                  transition-colors duration-150
                  ${isActive
                    ? 'bg-rausch/10 text-rausch'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
                  }
                  ${collapsed ? 'justify-center px-0' : ''}
                `}
                title={collapsed ? label : undefined}
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span>{label}</span>}
                {!collapsed && label === 'Board' && bookingCount > 0 && (
                  <span className="ml-auto bg-rausch text-white text-xs rounded-full px-2 py-0.5">
                    {bookingCount}
                  </span>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={onToggle}
        className="flex items-center justify-center h-12 border-t border-gray-100
                   text-gray-400 hover:text-gray-600 transition-colors"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </aside>
  )
}

// ── Mobile bottom tab bar ───────────────────────────────────────────────────

const MOBILE_TABS = [
  { to: '/',         icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/board',    icon: Columns3,       label: 'Board'    },
  { to: '/channels/connect', icon: Link2,   label: 'Channels' },
  { to: '/revenue',  icon: BarChart3,       label: 'Revenue'  },
  { to: '/settings', icon: Settings,        label: 'Settings' },
]

export function MobileTabBar({ bookingCount = 0 }: { bookingCount?: number }) {
  return (
    <nav
      className="md:hidden fixed bottom-0 inset-x-0 h-16 bg-white border-t border-gray-200
                 flex items-center justify-around z-sticky px-2"
    >
      {MOBILE_TABS.map(({ to, icon: Icon, label }) => (
        <NavLink
          key={to}
          to={to}
          end={to === '/'}
          className={({ isActive }) => `
            flex flex-col items-center gap-0.5 px-3 py-1 rounded-lg text-[10px] font-medium
            transition-colors duration-150
            ${isActive ? 'text-rausch' : 'text-gray-400'}
          `}
        >
          <div className="relative">
            <Icon className="w-5 h-5" />
            {label === 'Board' && bookingCount > 0 && (
              <span className="absolute -top-1 -right-2 bg-rausch text-white text-[9px]
                               rounded-full w-4 h-4 flex items-center justify-center">
                {bookingCount > 9 ? '9+' : bookingCount}
              </span>
            )}
          </div>
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  )
}
