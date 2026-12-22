export default function StatCard({ label, value, sub, color = 'cyan', icon }) {
  return (
    <div className={`stat-card ${color}`}>
      <div className="stat-label">{icon && <span style={{ marginRight: 5 }}>{icon}</span>}{label}</div>
      <div className="stat-value">{value ?? '—'}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  )
}
