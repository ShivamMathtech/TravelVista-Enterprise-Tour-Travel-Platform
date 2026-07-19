import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function Layout() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const navClass = ({ isActive }: { isActive: boolean }) => isActive ? 'nav-link active' : 'nav-link'

  return (
    <div className="app-shell">
      <header className="site-header">
        <Link className="brand" to="/">
          <span className="brand-mark">TV</span>
          <span><strong>TravelVista</strong><small>journeys with purpose</small></span>
        </Link>
        <button className="mobile-toggle" onClick={() => setOpen(!open)} aria-label="Toggle navigation">
          {open ? <X /> : <Menu />}
        </button>
        <nav className={open ? 'main-nav open' : 'main-nav'} onClick={() => setOpen(false)}>
          <NavLink className={navClass} to="/">Home</NavLink>
          <NavLink className={navClass} to="/tours">Tours</NavLink>
          <NavLink className={navClass} to="/about">About</NavLink>
          <NavLink className={navClass} to="/contact">Plan my trip</NavLink>
          {user ? (
            <>
              <NavLink className={navClass} to={user.role === 'ADMIN' ? '/admin' : '/dashboard'}>
                {user.role === 'ADMIN' ? 'Admin' : 'My trips'}
              </NavLink>
              <button className="text-button" onClick={logout}>Sign out</button>
            </>
          ) : <NavLink className="button small" to="/login">Sign in</NavLink>}
        </nav>
      </header>

      <main><Outlet /></main>

      <footer className="site-footer">
        <div>
          <div className="brand footer-brand"><span className="brand-mark">TV</span><strong>TravelVista</strong></div>
          <p>Curated journeys, transparent pricing and reliable support from planning to return.</p>
        </div>
        <div><strong>Explore</strong><Link to="/tours">All tours</Link><Link to="/about">Our approach</Link><Link to="/contact">Custom trip</Link></div>
        <div><strong>Contact</strong><span>hello@travelvista.local</span><span>+91 99999 99999</span><span>Dehradun, India</span></div>
        <div className="footer-bottom">© {new Date().getFullYear()} TravelVista. Enterprise reference project.</div>
      </footer>
    </div>
  )
}
