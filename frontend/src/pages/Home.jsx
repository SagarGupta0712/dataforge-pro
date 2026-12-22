import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'

const agentCards = [
  { icon: '🎨', bg: 'rgba(0,212,255,0.10)', name: 'DesignBot', desc: 'Recommends chart types, palettes & dashboard layouts for your specific data.' },
  { icon: '✍️', bg: 'rgba(255,183,0,0.10)',  name: 'CopyBot',   desc: 'Generates executive summaries and plain-English data stories for any audience.' },
  { icon: '⚙️', bg: 'rgba(0,230,118,0.10)',  name: 'FeatureBot',desc: 'Detects data quality issues, normalizes fields & engineers new derived features.' },
  { icon: '📈', bg: 'rgba(189,147,249,0.10)',name: 'DashBot',   desc: 'Builds live Chart.js dashboards with KPIs, trends & distributions automatically.' },
]

const features = [
  { icon: '🧹', title: 'Data Cleaning',  desc: 'Remove nulls, duplicates & outliers. Normalize dates, units, and text formats.' },
  { icon: '📐', title: 'Normalization',  desc: 'Standardize currencies, date formats, and column types across your dataset.' },
  { icon: '🔍', title: 'EDA Analysis',   desc: 'Statistical summaries, correlation matrices, histograms, and outlier detection.' },
  { icon: '📊', title: 'Live Dashboard', desc: 'Auto-generated KPI cards, bar, line, doughnut & scatter charts from your data.' },
  { icon: '💡', title: 'AI Insights',    desc: 'Four Claude-powered agents analyze and narrate your data for you.' },
  { icon: '📂', title: 'Any Format',     desc: 'Upload CSV, Excel (.xlsx/.xls), JSON, or TSV files up to 50 MB.' },
]

export default function Home() {
  const navigate = useNavigate()
  const { sessionId } = useApp()

  return (
    <div className="fade-in" style={{ maxWidth: 860, margin: '0 auto' }}>
      {/* Hero */}
      <div style={{ textAlign: 'center', padding: '48px 16px 36px' }}>
        <h1 style={{ fontSize: 46, letterSpacing: -2, lineHeight: 1.08, marginBottom: 16 }}>
          Raw Data →<br />
          <span style={{ color: 'var(--cyan)' }}>Actionable Intelligence</span>
        </h1>
        <p style={{ fontFamily: 'var(--font-mono)', fontSize: 13, color: 'var(--text-2)', lineHeight: 1.9, marginBottom: 28, maxWidth: 600, margin: '0 auto 28px' }}>
          DataForge combines four specialized Claude AI agents to clean, analyze,<br />
          and visualize your data — from messy CSV to boardroom-ready dashboards.
        </p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <button className="btn btn-primary" onClick={() => navigate('/ingest')}>⬆ Upload Data</button>
          {sessionId && <button className="btn btn-amber"   onClick={() => navigate('/dashboard')}>📊 My Dashboard</button>}
          <button className="btn btn-ghost"   onClick={() => navigate('/ingest')}>▶ Try Demo Data</button>
        </div>
      </div>

      {/* Agent cards */}
      <div className="grid-4" style={{ marginBottom: 28 }}>
        {agentCards.map(a => (
          <div key={a.name} className="card" style={{ cursor: 'pointer', transition: 'all 0.15s' }}
            onClick={() => navigate('/insights')}
            onMouseEnter={e => e.currentTarget.style.borderColor = 'var(--border-bright)'}
            onMouseLeave={e => e.currentTarget.style.borderColor = 'var(--border)'}
          >
            <div style={{ width: 38, height: 38, borderRadius: 9, background: a.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 19, marginBottom: 10 }}>{a.icon}</div>
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 5 }}>{a.name}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-3)', lineHeight: 1.6 }}>{a.desc}</div>
          </div>
        ))}
      </div>

      {/* Feature strip */}
      <div className="grid-3">
        {features.map(f => (
          <div key={f.title} className="card">
            <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 5 }}>{f.icon} {f.title}</div>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--text-3)', lineHeight: 1.6 }}>{f.desc}</div>
          </div>
        ))}
      </div>

      {/* Pipeline visual */}
      <div className="card" style={{ marginTop: 20, textAlign: 'center' }}>
        <div className="card-title">The Transformation Pipeline</div>
        <div className="pipeline" style={{ justifyContent: 'center' }}>
          {[
            { icon: '📂', label: 'Ingest' },
            { icon: '🧹', label: 'Clean' },
            { icon: '🔬', label: 'EDA' },
            { icon: '📊', label: 'Dashboard' },
            { icon: '💡', label: 'Insights' },
          ].map((s, i, arr) => (
            <div key={s.label} style={{ display: 'flex', alignItems: 'center' }}>
              <div className="pipe-step" style={{ cursor: 'pointer' }} onClick={() => navigate(i === 0 ? '/ingest' : i === 1 ? '/clean' : i === 2 ? '/eda' : i === 3 ? '/dashboard' : '/insights')}>
                <div className="pipe-step-circle">{s.icon}</div>
                <div className="pipe-step-label">{s.label}</div>
              </div>
              {i < arr.length - 1 && <div className="pipe-connector" style={{ width: 48, margin: '0 2px 18px' }} />}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
