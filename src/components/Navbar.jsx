import { useEffect, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import apiClient from '../api/client'

const paths = {
  dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  products: 'M3 7l9-5 9 5v10l-9 5-9-5z M3 7l9 5 9-5 M12 12v10 M7.5 4.5l9 5',
  collections: 'M2 7l10-5 10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  orders: 'M4 7h16l1 14H3z M8 10V6a4 4 0 0 1 8 0v4',
  contacts: 'M3 4h18v13H9l-6 4z M7 9h10 M7 13h6',
  reviews: 'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  security: 'M12 2l9 4v6q-1 6-9 10-8-4-9-10V6z M8 12l3 3 5-6',
  logout: 'M10 3H3v18h7 M9 12h13 M17 7l5 5-5 5',
  menu: 'M3 5h18 M3 12h18 M3 19h18',
  close: 'M5 5l14 14 M5 19L19 5',
  sun: 'M12 7a5 5 0 1 0 .01 0 M12 1v2 M12 21v2 M1 12h2 M21 12h2 M4 4l1.5 1.5 M18.5 18.5L20 20 M4 20l1.5-1.5 M18.5 5.5L20 4',
  moon: 'M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z',
  arrow: 'M4 12h16 M14 6l6 6-6 6',
  store: 'M3 10l2-7h14l2 7 M3 10q3 5 6 0 3 5 6 0 3 5 6 0 M5 13v8h14v-8 M10 21v-5h4v5',
}

export function Icon({ name }) {
  return <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill={name === 'dashboard' ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" strokeLinecap="round"><path d={paths[name]} /></svg>
}

const groups = [
  ['Menu', [['dashboard', 'Dashboard'], ['products', 'Products'], ['collections', 'Collections'], ['orders', 'Orders']]],
  ['Customers', [['contacts', 'Contacts'], ['reviews', 'Reviews']]],
  ['System', [['security', 'Database & Security']]],
]

export default function Navbar() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const [light, setLight] = useState(() => localStorage.getItem('adminTheme') === 'light')

  useEffect(() => {
    document.documentElement.classList.toggle('light', light)
    localStorage.setItem('adminTheme', light ? 'light' : 'dark')
  }, [light])

  useEffect(() => {
    const escape = event => { if (event.key === 'Escape') setOpen(false) }
    window.addEventListener('keydown', escape)
    return () => window.removeEventListener('keydown', escape)
  }, [])

  async function logout() {
    try {
      await apiClient.post('/api/auth/logout')
    } catch (error) {
      console.error('Logout error:', error.message)
    } finally {
      localStorage.removeItem('adminToken')
      navigate('/login', { replace: true })
    }
  }

  return <>
    <header className="mobile-top"><button aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(true)}><Icon name="menu" /></button>Modo Admin</header>
    {open && <button className="scrim" aria-label="Dismiss menu" onClick={() => setOpen(false)} />}
    <aside className={'sidebar' + (open ? ' expanded' : '')}>
      <div className="side-head">
        <NavLink className="wordmark" to="/dashboard" onClick={() => setOpen(false)}><Icon name="store" />Modo</NavLink>
        <button className="theme-switch" role="switch" aria-label="Dark mode" aria-checked={!light} onClick={() => setLight(!light)}>
          <Icon name="sun" /><span /><Icon name="moon" />
        </button>
        <button className="close-menu" aria-label="Close menu" onClick={() => setOpen(false)}><Icon name="close" /></button>
      </div>
      <nav aria-label="Admin navigation">
        {groups.map(([label, links]) => <div key={label}>
          <h2>{label}</h2>
          {links.map(([path, title]) => <NavLink key={path} to={'/' + path} onClick={() => setOpen(false)}><Icon name={path} />{title}</NavLink>)}
        </div>)}
      </nav>
      <button className="sign-out" onClick={logout}><Icon name="logout" />Log out</button>
    </aside>
  </>
}
