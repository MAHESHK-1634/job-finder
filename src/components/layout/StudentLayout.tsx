import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  Bell,
  Bookmark,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Compass,
  FileCheck2,
  Home,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Sun,
  User,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent } from '@/components/ui/drawer'
import { useApp } from '@/context/AppContext'
import { getConversations } from '@/services/messageService'
import { getNotifications } from '@/services/adminService'
import { cn } from '@/lib/utils'

interface NavGroup {
  label: string
  items: Array<{
    to: string
    label: string
    icon: LucideIcon
    end?: boolean
    badge?: number
  }>
}

const MOBILE_BOTTOM_NAV = [
  { to: '/student', label: 'Home', icon: Home, end: true },
  { to: '/student/find-jobs', label: 'Jobs', icon: Briefcase },
  { to: '/student/saved', label: 'Saved', icon: Bookmark },
  { to: '/student/messages', label: 'Chat', icon: MessageSquare },
  { to: '/student/profile', label: 'Profile', icon: User },
]

export function StudentLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [unreadMsgs, setUnreadMsgs] = useState(0)
  const [unreadNotifs, setUnreadNotifs] = useState(0)
  const { user, savedJobIds, darkMode, toggleDarkMode, logout, quickDemoLogin } = useApp()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    let active = true
    if (user?.role === 'student' && user.id) {
      getConversations('student', user.id)
        .then((list) => {
          if (active) setUnreadMsgs(list.reduce((sum, c) => sum + (c.unreadCount || 0), 0))
        })
        .catch(() => {
          if (active) setUnreadMsgs(0)
        })
      getNotifications('student')
        .then((list) => {
          if (active) setUnreadNotifs(list.filter((n) => !n.read).length)
        })
        .catch(() => {
          if (active) setUnreadNotifs(0)
        })
    } else {
      setUnreadMsgs(0)
      setUnreadNotifs(0)
    }
    return () => {
      active = false
    }
  }, [user?.id, user?.role, location.pathname])

  const navGroups: NavGroup[] = [
    {
      label: 'Discover',
      items: [
        { to: '/student', label: 'Dashboard', icon: Home, end: true },
        { to: '/student/find-jobs', label: 'Find Jobs', icon: Compass },
      ],
    },
    {
      label: 'My Work',
      items: [
        { to: '/student/applications', label: 'Applications', icon: FileCheck2 },
        {
          to: '/student/saved',
          label: 'Saved Jobs',
          icon: Bookmark,
          badge: savedJobIds.length,
        },
      ],
    },
    {
      label: 'Connect & Account',
      items: [
        { to: '/student/messages', label: 'Messages', icon: MessageSquare, badge: unreadMsgs },
        { to: '/student/notifications', label: 'Notifications', icon: Bell, badge: unreadNotifs },
        { to: '/student/profile', label: 'Profile & Settings', icon: User },
      ],
    },
  ]

  const getPageTitle = () => {
    const path = location.pathname
    if (path === '/student') return 'Student Dashboard'
    if (path.includes('find-jobs')) return 'Find Jobs'
    if (path.includes('jobs/')) return 'Shift Details'
    if (path.includes('applications')) return 'My Applications'
    if (path.includes('saved')) return 'Saved Jobs'
    if (path.includes('messages')) return 'Messages'
    if (path.includes('notifications')) return 'Notifications'
    if (path.includes('profile')) return 'Profile & Settings'
    return 'Student Portal'
  }

  const renderSidebarNav = (isCollapsed: boolean, onSelect?: () => void) => (
    <nav className="no-scrollbar flex-1 space-y-6 overflow-y-auto px-3.5 py-5">
      {navGroups.map((group) => (
        <div key={group.label} className="space-y-2">
          {!isCollapsed && (
            <p className="px-3.5 pb-1 text-[11px] font-bold uppercase tracking-widest text-teal-300/80">
              {group.label}
            </p>
          )}
          {group.items.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onSelect}
                title={isCollapsed ? item.label : undefined}
                className={({ isActive }) =>
                  cn(
                    'group flex items-center justify-between gap-3 rounded-control px-4 py-3 text-[15px] font-medium transition-all min-h-[48px] whitespace-nowrap',
                    isActive
                      ? 'bg-teal-500 text-white shadow-md font-semibold'
                      : 'text-slate-200 hover:bg-white/10 hover:text-white',
                    isCollapsed && 'justify-center px-2'
                  )
                }
              >
                <span className="flex items-center gap-3.5 min-w-0">
                  <Icon className="h-5 w-5 shrink-0" />
                  {!isCollapsed && <span className="truncate">{item.label}</span>}
                </span>
                {!isCollapsed && item.badge !== undefined && item.badge > 0 && (
                  <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[10px] font-extrabold text-navy-900">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            )
          })}
        </div>
      ))}
    </nav>
  )

  return (
    <div className="flex min-h-screen w-full overflow-x-clip bg-background text-text-main pb-20 md:pb-0">
      {/* Desktop Deep Navy Branded Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col bg-gradient-to-b from-[#0B1B3A] via-[#0E244D] to-[#0B1B3A] text-white border-r border-white/10 transition-all duration-200 sticky top-0 h-screen shrink-0 shadow-card',
          collapsed ? 'w-[84px]' : 'w-72'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <BrandLogo to="/student" light compact={collapsed} />
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderSidebarNav(collapsed)}

        <div className="border-t border-white/10 p-3 space-y-2.5">
          {!collapsed && (
            <>
              <div className="rounded-control border border-teal-400/25 bg-white/10 p-3 backdrop-blur">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-300">Campus Hub</span>
                  <span className="inline-flex items-center gap-1 text-teal-300">
                    <span className="h-2 w-2 rounded-full bg-teal-400" />
                    Active
                  </span>
                </div>
                <p className="mt-1 truncate text-xs font-bold text-white">
                  {user?.area ?? 'Anna Nagar, Chennai'} · TN
                </p>
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-control bg-white/10 p-1 text-[10px] font-bold">
                <span className="rounded-lg bg-teal-500 py-1.5 text-center text-white">Student</span>
                <button
                  type="button"
                  onClick={async () => {
                    await quickDemoLogin('employer')
                    navigate('/employer')
                  }}
                  className="rounded-lg py-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  Employer
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await quickDemoLogin('admin')
                    navigate('/admin')
                  }}
                  className="rounded-lg py-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  Admin
                </button>
              </div>
            </>
          )}

          <div className="flex items-center gap-2">
            <Link to="/" className="flex-1">
              <Button
                variant="outline"
                size="sm"
                className="w-full border-white/20 bg-white/10 text-white hover:bg-white/20 hover:border-white/30"
              >
                {collapsed ? 'Home' : 'Public Site'}
              </Button>
            </Link>
            {!collapsed && (
              <Button
                variant="ghost"
                size="sm"
                title="Sign Out"
                onClick={() => {
                  logout()
                  navigate('/login')
                }}
                className="px-2.5 text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
              >
                <LogOut className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile / Tablet Slide-out Drawer */}
      <Drawer open={drawerOpen} onOpenChange={setDrawerOpen}>
        <DrawerContent
          side="left"
          className="p-0 justify-between bg-[#0B1B3A] text-white border-white/10"
        >
          <div className="flex flex-col flex-1 overflow-hidden">
            <div className="flex h-16 items-center border-b border-white/10 px-5">
              <BrandLogo to="/student" light />
            </div>
            {renderSidebarNav(false, () => setDrawerOpen(false))}
          </div>

          <div className="border-t border-white/10 p-4 space-y-2.5">
            <div className="grid grid-cols-3 gap-1 rounded-control bg-white/10 p-1 text-[11px] font-bold">
              <span className="rounded-lg bg-teal-500 py-1.5 text-center text-white">Student</span>
              <button
                type="button"
                onClick={async () => {
                  await quickDemoLogin('employer')
                  setDrawerOpen(false)
                  navigate('/employer')
                }}
                className="rounded-lg py-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                Employer
              </button>
              <button
                type="button"
                onClick={async () => {
                  await quickDemoLogin('admin')
                  setDrawerOpen(false)
                  navigate('/admin')
                }}
                className="rounded-lg py-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                Admin
              </button>
            </div>
            <Link to="/" onClick={() => setDrawerOpen(false)} className="block">
              <Button
                variant="outline"
                className="w-full border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                Public Website
              </Button>
            </Link>
            <Button
              variant="ghost"
              className="w-full text-rose-300 hover:bg-rose-500/20 hover:text-rose-200"
              onClick={() => {
                logout()
                setDrawerOpen(false)
                navigate('/login')
              }}
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </DrawerContent>
      </Drawer>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Clean Minimal Top Navbar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface px-4 shadow-soft sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open student menu"
              className="lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h2 className="font-heading text-lg font-bold text-text-main truncate">
              {getPageTitle()}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              aria-label="Toggle theme"
              className="rounded-full"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-text-main" />}
            </Button>

            <Link to="/student/notifications">
              <Button
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                className="relative rounded-full"
              >
                <Bell className="h-5 w-5 text-text-main" />
                {unreadNotifs > 0 && (
                  <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-amber-500 ring-2 ring-surface" />
                )}
              </Button>
            </Link>

            <Link
              to="/student/profile"
              className="flex items-center gap-2 rounded-full border border-border bg-surface-elevated py-1 pl-1 pr-3 hover:border-teal-500/50 transition-colors"
            >
              <Avatar
                src={user?.avatar}
                alt={user?.name ?? 'Aarav Sharma'}
                className="h-8 w-8"
              />
              <span className="hidden sm:inline text-xs font-semibold text-text-main max-w-[120px] truncate">
                {user?.name ?? 'Aarav Sharma'}
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 px-3.5 py-5 pb-24 sm:px-6 md:pb-8 lg:px-8">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.16, ease: 'easeOut' }}
            className="w-full min-w-0"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Student mobile navigation"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-border bg-surface shadow-[0_-4px_18px_rgba(11,27,58,0.08)] md:hidden"
      >
        {MOBILE_BOTTOM_NAV.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'flex min-h-[58px] flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors',
                  isActive
                    ? 'text-teal-600 dark:text-teal-300'
                    : 'text-text-muted hover:text-text-main'
                )
              }
            >
              <Icon className="h-5 w-5" />
              <span>{item.label}</span>
            </NavLink>
          )
        })}
      </nav>
    </div>
  )
}
