import { NavLink } from 'react-router-dom'

const tabs = [
  { to: '/',         icon: '⚡', label: 'Job' },
  { to: '/photos',   icon: '📷', label: 'Photos' },
  { to: '/costs',    icon: '🧾', label: 'Costs' },
  { to: '/history',  icon: '📋', label: 'History' },
]

export default function Layout({ children }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <main style={{ flex: 1, overflowY: 'auto', paddingBottom: 72 }}>
        {children}
      </main>
      <nav style={{
        position: 'fixed', bottom: 0, left: '50%', transform: 'translateX(-50%)',
        width: '100%', maxWidth: 480,
        background: 'var(--bg2)',
        borderTop: '1px solid var(--border)',
        display: 'flex',
        zIndex: 100
      }}>
        {tabs.map(tab => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end={tab.to === '/'}
            style={({ isActive }) => ({
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              padding: '10px 0 8px',
              fontSize: 10,
              fontWeight: 600,
              letterSpacing: '.06em',
              textTransform: 'uppercase',
              fontFamily: 'var(--mono)',
              color: isActive ? 'var(--accent)' : 'var(--text3)',
              textDecoration: 'none',
              gap: 3,
              transition: 'color .15s'
            })}
          >
            <span style={{ fontSize: 20 }}>{tab.icon}</span>
            {tab.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
