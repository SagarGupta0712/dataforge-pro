import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext'
import { cleanData, getStats, runAgent } from '../services/api'
import AgentPanel from '../components/ui/AgentPanel'
import StatCard from '../components/ui/StatCard'

const OPS = [
  { id: 'remove_duplicates', label: '🗑 Remove Duplicate Rows' },
  { id: 'fill_nulls_mean',   label: '📊 Fill Nulls with Mean' },
  { id: 'fill_nulls_median', label: '📊 Fill Nulls with Median' },
  { id: 'drop_null_rows',    label: '✂ Drop Rows with Nulls' },
  { id: 'trim_strings',      label: '✂ Trim Whitespace' },
  { id: 'normalize_dates',   label: '📅 Normalize Date Columns' },
  { id: 'fix_outliers_cap',  label: '📐 Cap Extreme Outliers (3×IQR)' },
  { id: 'lowercase_text',    label: '🔡 Lowercase All Text' },
]

const PIPE_STEPS = [
  { icon:'📋', label:'Scan' },
  { icon:'🔍', label:'Detect' },
  { icon:'🧹', label:'Clean' },
  { icon:'✅', label:'Validate' },
]

export default function Clean() {
  const navigate = useNavigate()
  const { sessionId, apiKey, agentOutputs, agentStatus, setAgent, cleanStats, setCleanStats } = useApp()
  const [stats, setStats]           = useState(null)
  const [colStats, setColStats]     = useState([])
  const [pipeStep, setPipeStep]     = useState(0)
  const [selected, setSelected]     = useState([])
  const [applying, setApplying]     = useState(false)
  const [log, setLog]               = useState([])

  useEffect(() => {
    if (!sessionId) return
    getStats(sessionId).then(r => {
      setStats(r.data.stats)
      setColStats(r.data.column_stats)
      setCleanStats(r.data.stats)
    }).catch(() => {})
  }, [sessionId])

  const toggleOp = (id) => setSelected(p => p.includes(id) ? p.filter(x=>x!==id) : [...p, id])

  const applyOps = async () => {
    if (!selected.length) { toast.error('Select at least one operation'); return }
    setApplying(true)
    const tid = toast.loading('Applying operations…')
    try {
      const { data } = await cleanData(sessionId, selected)
      setStats(data.after)
      setLog(p => [...p, ...data.operations_applied])
      setPipeStep(s => Math.min(s+1, 3))
      toast.success(`✅ ${data.operations_applied.length} operation(s) applied`, { id: tid })
    } catch(e) {
      toast.error(e.response?.data?.detail || 'Clean failed', { id: tid })
    } finally { setApplying(false) }
  }

  const runFeatureBot = async () => {
    if (!apiKey) { toast.error('Set your API key first'); return }
    setAgent('feature','thinking')
    try {
      const { data } = await runAgent('feature', apiKey, sessionId)
      setAgent('feature', data.status, data.output)
      setPipeStep(1)
    } catch(e) {
      setAgent('feature','error', e.response?.data?.detail || 'Agent error')
    }
  }

  if (!sessionId) return (
    <div className="fade-in" style={{ textAlign:'center', padding:'80px 20px', color:'var(--text-3)', fontFamily:'var(--font-mono)', fontSize:13 }}>
      No data loaded. <span style={{ color:'var(--cyan)', cursor:'pointer' }} onClick={()=>navigate('/ingest')}>Upload a file first →</span>
    </div>
  )

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-title">Clean & Wrangle</div>
        <div className="page-subtitle">// FeatureBot detects issues · You apply fixes</div>
      </div>

      {/* Pipeline */}
      <div className="pipeline">
        {PIPE_STEPS.map((s, i) => (
          <div key={s.label} style={{ display:'flex', alignItems:'center' }}>
            <div className={`pipe-step ${i < pipeStep ? 'done' : i === pipeStep ? 'active' : ''}`}>
              <div className="pipe-step-circle">{s.icon}</div>
              <div className="pipe-step-label">{s.label}</div>
            </div>
            {i < PIPE_STEPS.length-1 && <div className={`pipe-connector${i < pipeStep ? ' done':''}`} />}
          </div>
        ))}
      </div>

      {/* Stats */}
      <div className="grid-4" style={{ marginBottom:20 }}>
        <StatCard label="Total Rows"  value={stats?.total_rows?.toLocaleString()??'—'}    color="cyan"   />
        <StatCard label="Null Values" value={stats?.null_count?.toLocaleString()??'—'}    color="amber"  />
        <StatCard label="Duplicates"  value={stats?.duplicate_count?.toLocaleString()??'—'} color="red" />
        <StatCard label="Columns"     value={stats?.column_count??'—'}                    color="purple" />
      </div>

      {/* FeatureBot */}
      <div style={{ marginBottom:20 }}>
        <AgentPanel
          icon="⚙️" bg="rgba(0,230,118,0.1)"
          name="FeatureBot" role="Data Quality & Feature Engineering Agent"
          status={agentStatus.feature||'idle'}
          output={agentOutputs.feature||''}
          onRun={runFeatureBot} runLabel="Analyze Data"
        />
      </div>

      <div className="grid-2" style={{ marginBottom:20 }}>
        {/* Operations selector */}
        <div className="card">
          <div className="card-title">Select Cleaning Operations</div>
          <div style={{ display:'flex', flexDirection:'column', gap:6, marginBottom:14 }}>
            {OPS.map(op => (
              <label key={op.id} style={{ display:'flex', alignItems:'center', gap:9, cursor:'pointer', fontFamily:'var(--font-mono)', fontSize:12, color: selected.includes(op.id) ? 'var(--text-1)' : 'var(--text-2)', padding:'6px 8px', borderRadius:6, background: selected.includes(op.id) ? 'rgba(0,212,255,0.07)' : 'transparent', border: selected.includes(op.id) ? '1px solid rgba(0,212,255,0.2)' : '1px solid transparent', transition:'all 0.15s' }}>
                <input type="checkbox" checked={selected.includes(op.id)} onChange={()=>toggleOp(op.id)} style={{ accentColor:'var(--cyan)' }} />
                {op.label}
              </label>
            ))}
          </div>
          <button className="btn btn-primary" onClick={applyOps} disabled={applying || !selected.length}>
            {applying ? <><span className="spinner" /> Applying…</> : `Apply ${selected.length} Operation${selected.length!==1?'s':''}`}
          </button>
        </div>

        {/* Operation log + column quality */}
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          {log.length > 0 && (
            <div className="card">
              <div className="card-title">Operations Log</div>
              {log.map((l,i) => (
                <div key={i} style={{ display:'flex', gap:10, padding:'7px 0', borderBottom:'1px solid rgba(42,53,69,0.5)', fontFamily:'var(--font-mono)', fontSize:11 }}>
                  <span style={{ color:'var(--green)' }}>✓</span>
                  <span style={{ color:'var(--text-2)' }}>{l}</span>
                </div>
              ))}
              <button className="btn btn-amber btn-sm" style={{ marginTop:12 }} onClick={()=>navigate('/eda')}>→ Proceed to EDA</button>
            </div>
          )}
          <div className="card">
            <div className="card-title">Column Completeness</div>
            {colStats.map(c => {
              const pct = 100 - c.null_pct
              return (
                <div key={c.name} className="col-bar-row">
                  <div className="col-bar-name" title={c.name}>{c.name}</div>
                  <div className="col-bar-track"><div className="col-bar-fill" style={{ width:`${pct}%`, background: pct<80?'var(--red)':pct<95?'var(--amber)':'var(--green)' }} /></div>
                  <div className="col-bar-pct">{pct.toFixed(0)}%</div>
                  <span className={`tag ${pct<80?'tag-red':pct<95?'tag-amber':'tag-green'}`} style={{ flexShrink:0 }}>{c.dtype}</span>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
