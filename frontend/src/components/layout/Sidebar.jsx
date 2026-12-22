import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../../context/AppContext'

const navItems = [
  { to: '/',          icon: '🏠', label: 'Home' },
  { to: '/ingest',    icon: '📥', label: 'Data Ingest' },
  { to: '/clean',     icon: '🧹', label: 'Clean & Wrangle' },
  { to: '/eda',       icon: '🔬', label: 'EDA' },
  { to: '/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/insights',  icon: '💡', label: 'AI Insights' },
]

const agents = [
  { key: 'design',  color: 'var(--cyan)',   icon: '🎨', name: 'DesignBot',  role: 'UI/Visualization' },
  { key: 'copy',    color: 'var(--amber)',  icon: '✍️',  name: 'CopyBot',   role: 'Narrative & Insights' },
  { key: 'feature', color: 'var(--green)',  icon: '⚙️',  name: 'FeatureBot',role: 'Feature Engineering' },
  { key: 'dash',    color: 'var(--purple)', icon: '📈', name: 'DashBot',   role: 'Dashboard Builder' },
]

export default function Sidebar() {
  const { agentStatus, sessionId } = useApp()
  const navigate = useNavigate()

  return (
    <aside className="sidebar">
      <div className="sidebar-section">
        <div className="sidebar-label">Navigation</div>
        {navItems.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <span className="nav-icon">{icon}</span>
            {label}
          </NavLink>
        ))}
      </div>

      <div className="sidebar-section">
        <div className="sidebar-label">Agents</div>
        {agents.map(a => {
          const st = agentStatus[a.key] || 'idle'
          return (
            <div key={a.key} className="agent-mini" onClick={() => navigate('/insights')}>
              <div className="agent-mini-header">
                <div className="agent-dot" style={{ background: a.color }} />
                <span className="agent-mini-name">{a.name}</span>
              </div>
              <div className="agent-mini-role">{a.role}</div>
              <div className={`agent-mini-status ${st === 'thinking' ? 'working' : st === 'done' ? 'done' : ''}`}>
                {st === 'idle' ? 'Idle' : st === 'thinking' ? '⟳ Working…' : st === 'done' ? '✓ Done' : '✕ Error'}
              </div>
            </div>
          )
        })}
      </div>

      {sessionId && (
        <div className="sidebar-section">
          <div className="sidebar-label">Quick Actions</div>
          <button className="btn btn-primary btn-sm" style={{ width: '100%', justifyContent: 'center' }} onClick={() => navigate('/dashboard')}>
            📊 View Dashboard
          </button>
        </div>
      )}
    </aside>
  )
}
