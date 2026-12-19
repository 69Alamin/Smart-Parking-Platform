import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import Logo from './Logo'
import Button from './Button'
import { NAV_LINKS } from '../data/site'

const linkClass = ({ isActive }) =>
  `relative px-1 py-2 text-[15px] font-medium transition-colors ${
    isActive ? 'text-brand-700' : 'text-ink-700 hover:text-ink-900'
  }`

export default function Navbar() {
  // the menu is "open" only for the page it was opened on, so it closes automatically on navigation
  const [openPath, setOpenPath] = useState(null)
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const open = openPath === pathname

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={`sticky top-0 z-50 border-b bg-white/85 backdrop-blur-lg transition-shadow ${
        scrolled ? 'border-ink-100 shadow-sm' : 'border-transparent'
      }`}
    >
      <div className="mx-auto flex h-[76px] max-w-7xl items-center justify-between px-5 sm:px-8">
        <Logo />

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-9 lg:flex" aria-label="Main">
          {NAV_LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {({ isActive }) => (
                <>
                  {l.label}
                  <span
                    className={`absolute inset-x-0 -bottom-0.5 h-0.5 rounded-full bg-brand-600 transition-transform duration-200 ${
                      isActive ? 'scale-x-100' : 'scale-x-0'
                    }`}
                  />
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center gap-3 lg:flex">
          <span className="mr-1 h-6 w-px bg-ink-200" aria-hidden />
          <Button to="/login" variant="ghost" size="sm" className="text-[15px]">
            Log in
          </Button>
          <Button to="/register">Get started</Button>
        </div>

        {/* Mobile toggle */}
        <button
          type="button"
          onClick={() => setOpenPath(open ? null : pathname)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="grid h-11 w-11 place-items-center rounded-xl border border-ink-200 text-ink-900 lg:hidden"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`grid overflow-hidden border-t border-ink-100 bg-white transition-[grid-template-rows] duration-300 lg:hidden ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr] border-transparent'
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <nav className="flex flex-col gap-1 px-5 py-4 sm:px-8" aria-label="Mobile">
            {NAV_LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.end}
                tabIndex={open ? 0 : -1}
                className={({ isActive }) =>
                  `rounded-xl px-4 py-3 text-base font-medium ${
                    isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-700 hover:bg-ink-50'
                  }`
                }
              >
                {l.label}
              </NavLink>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Button to="/login" variant="outline" tabIndex={open ? 0 : -1}>
                Log in
              </Button>
              <Button to="/register" tabIndex={open ? 0 : -1}>
                Get started
              </Button>
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}
