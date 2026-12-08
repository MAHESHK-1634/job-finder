import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowUpRight, MapPin, Menu, Moon, Sun } from 'lucide-react'
import { BrandLogo } from '@/components/shared/BrandLogo'
import { Footer } from '@/components/shared/Footer'
import { Button } from '@/components/ui/button'
import { Drawer, DrawerContent } from '@/components/ui/drawer'
import { useApp } from '@/context/AppContext'
import { cn } from '@/lib/utils'

const NAV_LINKS = [
  { to: '/', label: 'Home' },
  { to: '/student/find-jobs', label: 'Find Jobs' },
  { to: '/about', label: 'About' },
  { to: '/faq', label: 'FAQ' },
  { to: '/contact', label: 'Contact' },
]

export function PublicLayout() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { user, darkMode, toggleDarkMode, quickDemoLogin } = useApp()
  const navigate = useNavigate()
  const location = useLocation()

  const handlePortalJump = async (role: 'student' | 'employer' | 'admin') => {
    await quickDemoLogin(role)
    setMobileOpen(false)
    if (role === 'student') navigate('/student')
    if (role === 'employer') navigate('/employer')
    if (role === 'admin') navigate('/admin')
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-text-main">
      <header className="fixed inset-x-0 top-0 z-50 border-b border-border bg-surface shadow-soft">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          {/* Left: Brand + Tamil Nadu Hub Indicator */}
          <div className="flex items-center gap-3.5 shrink-0">
            <BrandLogo />
            <div className="hidden lg:flex items-center gap-1.5 rounded-full border border-border bg-surface-elevated px-2.5 py-1 text-[11px] font-semibold text-text-muted">
              <MapPin className="h-3 w-3 text-teal-500" />
              <span>Tamil Nadu Only</span>
            </div>
          </div>

          {/* Center: Segmented Navigation Pill Bar */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 rounded-full border border-border bg-surface-elevated p-1"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'rounded-full px-4 py-1.5 text-sm font-semibold transition-all duration-150',
                    isActive
                      ? 'bg-navy text-white shadow-soft dark:bg-teal-500 dark:text-navy-900'
                      : 'text-text-muted hover:text-text-main hover:bg-surface'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Right: Theme Toggle + Auth / Portal Action */}
          <div className="hidden items-center gap-2.5 md:flex shrink-0">
            <Button
              variant="outline"
              size="icon"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="h-9 w-9 rounded-full border-border bg-surface-elevated hover:border-teal-500/40"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-text-main" />}
            </Button>

            {user ? (
              <Button
                variant="accent"
                className="h-9 rounded-full px-4 text-xs font-bold shadow-soft"
                onClick={() =>
                  navigate(
                    user.role === 'student'
                      ? '/student'
                      : user.role === 'employer'
                        ? '/employer'
                        : '/admin'
                  )
                }
              >
                <span>
                  {user.role.charAt(0).toUpperCase() + user.role.slice(1)} Portal
                </span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Button>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" className="h-9 rounded-full px-4 text-sm font-semibold">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="shimmer" className="h-9 rounded-full px-5 text-sm font-bold shadow-soft">
                    Get Started
                  </Button>
                </Link>
              </>
            )}
          </div>

          <div className="flex items-center gap-2 md:hidden shrink-0">
            <Button
              variant="outline"
              size="icon"
              onClick={toggleDarkMode}
              aria-label="Toggle dark mode"
              className="h-9 w-9 rounded-full border-border bg-surface-elevated"
            >
              {darkMode ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-text-main" />}
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              className="h-9 w-9 rounded-xl border-border bg-surface-elevated"
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </header>

      <Drawer open={mobileOpen} onOpenChange={setMobileOpen}>
        <DrawerContent side="left" className="gap-6">
          <BrandLogo />
          <nav className="flex flex-col gap-1.5">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'rounded-control px-4 py-3 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-teal-500/12 text-teal-700 dark:text-teal-300'
                      : 'text-text-main hover:bg-surface-elevated'
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="space-y-2.5 border-t border-border pt-5">
            <Link to="/login" onClick={() => setMobileOpen(false)} className="block">
              <Button variant="outline" className="w-full">
                Sign In
              </Button>
            </Link>
            <Link to="/register" onClick={() => setMobileOpen(false)} className="block">
              <Button variant="accent" className="w-full">
                Create Free Account
              </Button>
            </Link>
          </div>

          <div className="space-y-2 border-t border-border pt-4">
            <p className="text-xs font-semibold uppercase tracking-wider text-text-muted">
              Quick Demo Portals
            </p>
            <div className="grid grid-cols-1 gap-2">
              <Button variant="outline" size="sm" onClick={() => handlePortalJump('student')}>
                Student Portal Demo
              </Button>
              <Button variant="outline" size="sm" onClick={() => handlePortalJump('employer')}>
                Employer Portal Demo
              </Button>
              <Button variant="outline" size="sm" onClick={() => handlePortalJump('admin')}>
                Admin Panel Demo
              </Button>
            </div>
          </div>
        </DrawerContent>
      </Drawer>

      <main className="flex-1 pt-16 overflow-x-hidden">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: 'easeOut' }}
        >
          <Outlet />
        </motion.div>
      </main>

      <Footer />
    </div>
  )
}
