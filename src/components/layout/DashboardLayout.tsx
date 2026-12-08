import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  ChevronLeft,
  ChevronRight,
  Flag,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  PlusCircle,
  Settings,
  Star,
  Sun,
  Users,
} from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { Avatar } from '@/components/ui/avatar'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent } from '@/components/ui/drawer'
import { useApp } from '@/context/AppContext'
import { getEmployerApplications } from '@/services/applicationService'
import { getConversations } from '@/services/messageService'
import { getNotifications, getReports } from '@/services/adminService'
import { getAllJobsForAdmin } from '@/services/jobService'
import { cn } from '@/lib/utils'

interface NavItem {
  to: string
  label: string
  icon: LucideIcon
  end?: boolean
  badge?: number
}

interface NavGroup {
  group: string
  items: NavItem[]
}

const EMPLOYER_GROUPS: NavGroup[] = [
  {
    group: 'Hiring',
    items: [
      { to: '/employer', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/employer/post-job', label: 'Post a Job', icon: PlusCircle },
      { to: '/employer/jobs', label: 'My Jobs', icon: Briefcase },
      { to: '/employer/applicants', label: 'Applicants', icon: Users },
    ],
  },
  {
    group: 'Workspace',
    items: [
      { to: '/employer/messages', label: 'Messages', icon: MessageSquare },
      { to: '/employer/profile', label: 'Business Profile', icon: Building2 },
      { to: '/employer/reviews', label: 'Student Reviews', icon: Star },
      { to: '/employer/settings', label: 'Alerts & Settings', icon: Settings },
    ],
  },
]

const ADMIN_GROUPS: NavGroup[] = [
  {
    group: 'Command Center',
    items: [
      { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
      { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
    ],
  },
  {
    group: 'Moderation',
    items: [
      { to: '/admin/jobs', label: 'Job Moderation', icon: Briefcase },
      { to: '/admin/reports', label: 'Reports & Blocks', icon: Flag },
      { to: '/admin/reviews', label: 'Reviews Queue', icon: Star },
    ],
  },
  {
    group: 'Directory',
    items: [{ to: '/admin/users', label: 'Users Directory', icon: Users }],
  },
]

export function DashboardLayout({ role }: { role: 'employer' | 'admin' }) {
  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [pendingApplicants, setPendingApplicants] = useState(0)
  const [unreadMessages, setUnreadMessages] = useState(0)
  const [flaggedJobsCount, setFlaggedJobsCount] = useState(0)
  const [openReportsCount, setOpenReportsCount] = useState(0)
  const [unreadNotifs, setUnreadNotifs] = useState(0)
  const { user, darkMode, toggleDarkMode, logout, quickDemoLogin } = useApp()
  const navigate = useNavigate()
  const location = useLocation()

  useEffect(() => {
    let active = true
    if (role === 'employer') {
      if (user?.role === 'employer' && user.id) {
        getEmployerApplications(user.id)
          .then((apps) => {
            if (active) {
              setPendingApplicants(
                apps.filter((a) => a.status === 'applied' || a.status === 'shortlisted').length
              )
            }
          })
          .catch(() => {
            if (active) setPendingApplicants(0)
          })
        getConversations('employer', user.id)
          .then((list) => {
            if (active) setUnreadMessages(list.reduce((sum, c) => sum + (c.unreadCount || 0), 0))
          })
          .catch(() => {
            if (active) setUnreadMessages(0)
          })
        getNotifications('employer')
          .then((list) => {
            if (active) setUnreadNotifs(list.filter((n) => !n.read).length)
          })
          .catch(() => {
            if (active) setUnreadNotifs(0)
          })
      } else {
        setPendingApplicants(0)
        setUnreadMessages(0)
        setUnreadNotifs(0)
      }
    } else {
      getAllJobsForAdmin()
        .then((jobs) => {
          if (active) setFlaggedJobsCount(jobs.filter((j) => j.status === 'flagged').length)
        })
        .catch(() => {
          if (active) setFlaggedJobsCount(0)
        })
      getReports()
        .then((reps) => {
          const open = reps.filter((r) => r.status === 'open').length
          if (active) {
            setOpenReportsCount(open)
            setUnreadNotifs(open)
          }
        })
        .catch(() => {
          if (active) {
            setOpenReportsCount(0)
            setUnreadNotifs(0)
          }
        })
    }
    return () => {
      active = false
    }
  }, [role, user?.id, user?.role, location.pathname])

  const groups: NavGroup[] =
    role === 'employer'
      ? EMPLOYER_GROUPS.map((grp) => ({
          ...grp,
          items: grp.items.map((item) => {
            if (item.to === '/employer/applicants') return { ...item, badge: pendingApplicants }
            if (item.to === '/employer/messages') return { ...item, badge: unreadMessages }
            return item
          }),
        }))
      : ADMIN_GROUPS.map((grp) => ({
          ...grp,
          items: grp.items.map((item) => {
            if (item.to === '/admin/jobs') return { ...item, badge: flaggedJobsCount }
            if (item.to === '/admin/reports') return { ...item, badge: openReportsCount }
            return item
          }),
        }))
  const portalTitle = role === 'employer' ? 'Employer Workspace' : 'Admin Console'
  const fallbackName = role === 'employer' ? 'Third Wave Roastery' : 'Priya Menon'

  const getCurrentLabel = () => {
    for (const g of groups) {
      for (const item of g.items) {
        if (item.end ? location.pathname === item.to : location.pathname.startsWith(item.to)) {
          return item.label
        }
      }
    }
    return portalTitle
  }

  const renderLinks = (isCollapsed: boolean, onSelect?: () => void) => (
    <nav className="no-scrollbar flex-1 space-y-5 overflow-y-auto px-3.5 py-4">
      {groups.map((grp) => (
        <div key={grp.group} className="space-y-1.5">
          {!isCollapsed && (
            <p className="px-3.5 pb-1 text-[11px] font-bold uppercase tracking-widest text-teal-300/80">
              {grp.group}
            </p>
          )}
          {grp.items.map((item) => {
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
                    'flex items-center justify-between gap-3 rounded-control px-4 py-3 text-[15px] font-medium transition-all min-h-[46px] whitespace-nowrap',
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
    <div className="flex min-h-screen w-full overflow-x-clip bg-background text-text-main">
      {/* Desktop Deep Navy Branded Sidebar */}
      <aside
        className={cn(
          'hidden lg:flex flex-col bg-gradient-to-b from-[#0B1B3A] via-[#0E244D] to-[#0B1B3A] text-white border-r border-white/10 transition-all duration-200 sticky top-0 h-screen shrink-0 shadow-card',
          collapsed ? 'w-[84px]' : 'w-72'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b border-white/10 px-4">
          <BrandLogo to={role === 'employer' ? '/employer' : '/admin'} light compact={collapsed} />
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="rounded-lg p-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        {renderLinks(collapsed)}

        <div className="border-t border-white/10 p-3 space-y-2.5">
          {!collapsed && (
            <>
              <div className="rounded-control border border-teal-400/25 bg-white/10 p-3 backdrop-blur">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-300">
                    {role === 'admin' ? 'Control Center' : 'Hiring Hub'}
                  </span>
                  <span className="inline-flex items-center gap-1 text-teal-300">
                    <span className="h-2 w-2 rounded-full bg-teal-400" />
                    Live
                  </span>
                </div>
                <p className="mt-1 truncate text-xs font-bold text-white">
                  Tamil Nadu Only
                </p>
              </div>

              <div className="grid grid-cols-3 gap-1 rounded-control bg-white/10 p-1 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={async () => {
                    await quickDemoLogin('student')
                    navigate('/student')
                  }}
                  className="rounded-lg py-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  Student
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await quickDemoLogin('employer')
                    navigate('/employer')
                  }}
                  className={cn(
                    'rounded-lg py-1.5 text-center',
                    role === 'employer' ? 'bg-teal-500 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  )}
                >
                  Employer
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await quickDemoLogin('admin')
                    navigate('/admin')
                  }}
                  className={cn(
                    'rounded-lg py-1.5 text-center',
                    role === 'admin' ? 'bg-teal-500 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                  )}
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
                className="w-full justify-center border-white/20 bg-white/10 text-white hover:bg-white/20"
              >
                {collapsed ? 'Site' : 'Public Site'}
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

      {/* Mobile Drawer Sidebar */}
      <Drawer open={mobileOpen} onOpenChange={setMobileOpen}>
        <DrawerContent
          side="left"
          className="p-0 justify-between bg-[#0B1B3A] text-white border-white/10"
        >
          <div className="flex flex-col flex-1 overflow-hidden">
            <div className="flex h-16 items-center border-b border-white/10 px-5">
              <BrandLogo to={role === 'employer' ? '/employer' : '/admin'} light />
            </div>
            {renderLinks(false, () => setMobileOpen(false))}
          </div>
          <div className="border-t border-white/10 p-4 space-y-2.5">
            <div className="grid grid-cols-3 gap-1 rounded-control bg-white/10 p-1 text-[11px] font-bold">
              <button
                type="button"
                onClick={async () => {
                  await quickDemoLogin('student')
                  setMobileOpen(false)
                  navigate('/student')
                }}
                className="rounded-lg py-1.5 text-slate-300 hover:bg-white/10 hover:text-white"
              >
                Student
              </button>
              <button
                type="button"
                onClick={async () => {
                  await quickDemoLogin('employer')
                  setMobileOpen(false)
                  navigate('/employer')
                }}
                className={cn(
                  'rounded-lg py-1.5 text-center',
                  role === 'employer' ? 'bg-teal-500 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                )}
              >
                Employer
              </button>
              <button
                type="button"
                onClick={async () => {
                  await quickDemoLogin('admin')
                  setMobileOpen(false)
                  navigate('/admin')
                }}
                className={cn(
                  'rounded-lg py-1.5 text-center',
                  role === 'admin' ? 'bg-teal-500 text-white' : 'text-slate-300 hover:bg-white/10 hover:text-white'
                )}
              >
                Admin
              </button>
            </div>
            <Link to="/" onClick={() => setMobileOpen(false)} className="block">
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
                setMobileOpen(false)
                navigate('/login')
              }}
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </Button>
          </div>
        </DrawerContent>
      </Drawer>

      {/* Main Content Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-4 border-b border-border bg-surface px-4 shadow-soft sm:px-6 lg:px-8">
          <div className="flex items-center gap-3 min-w-0">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setMobileOpen(true)}
              aria-label="Open sidebar menu"
              className="lg:hidden shrink-0"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <h2 className="font-heading text-lg font-bold text-text-main truncate">
              {getCurrentLabel()}
            </h2>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {role === 'employer' && (
              <Link to="/employer/post-job" className="hidden sm:block">
                <Button variant="accent" size="sm">
                  <PlusCircle className="h-4 w-4" />
                  Post a Job
                </Button>
              </Link>
            )}

            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="rounded-full"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-text-main" />}
            </Button>

            <Link to={role === 'employer' ? '/employer/settings' : '/admin/reports'}>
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

            <div className="flex items-center gap-2 rounded-full border border-border bg-surface-elevated py-1 pl-1 pr-3">
              <Avatar
                src={user?.avatar}
                alt={user?.name ?? fallbackName}
                className="h-8 w-8"
              />
              <span className="hidden sm:inline text-xs font-semibold text-text-main max-w-[130px] truncate">
                {user?.name ?? fallbackName}
              </span>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full min-w-0 max-w-7xl flex-1 p-3.5 sm:p-6 lg:p-8">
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
    </div>
  )
}
