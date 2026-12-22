import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext'
import { getDashboard, runAgent } from '../services/api'
import AgentPanel from '../components/ui/AgentPanel'
import StatCard from '../components/ui/StatCard'
import ChartBox from '../components/charts/ChartBox'

export default function Dashboard() {
  const navigate = useNavigate()
  const { sessionId, apiKey, agentOutputs, agentStatus, setAgent, dashData, setDashData } = useApp()
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!sessionId || dashData) return
    fetchDash()
  }, [sessionId])

  const fetchDash = async () => {
    setLoading(true)
    try {
      const { data } = await getDashboard(sessionId)
      setDashData(data)
    } catch(e) {
      toast.error('Failed to build dashboard')
    } finally { setLoading(false) }
  }

  const runDesignBot = async () => {
    if (!apiKey) { toast.error('Set your API key first'); return }
    setAgent('design','thinking')
    try {
      const { data } = await runAgent('design', apiKey, sessionId)
      setAgent('design', data.status, data.output)
    } catch(e) {
      setAgent('design','error')
    }
  }

  const runDashBot = async () => {
    if (!apiKey) { toast.error('Set your API key first'); return }
    setAgent('dash','thinking')
    try {
      const { data } = await runAgent('dash', apiKey, sessionId)
      setAgent('dash', data.status, data.output)
    } catch(e) {
      setAgent('dash','error')
    }
  }

  const runBothAgents = async () => {
    if (!apiKey) { toast.error('Set your API key first'); return }
    toast.loading('Running DesignBot + DashBot…', { id:'agents' })
    await Promise.all([runDesignBot(), runDashBot()])
    toast.success('Agents completed!', { id:'agents' })
  }

  if (!sessionId) return (
    <div className="fade-in" style={{ textAlign:'center', padding:'80px 20px', color:'var(--text-3)', fontFamily:'var(--font-mono)', fontSize:13 }}>
      No data loaded. <span style={{ color:'var(--cyan)', cursor:'pointer' }} onClick={()=>navigate('/ingest')}>Upload a file first →</span>
    </div>
  )

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-title">Live Dashboard</div>
        <div className="page-subtitle">// DashBot builds charts · DesignBot styles them</div>
      </div>

      {/* KPIs */}
      {dashData?.kpis?.length > 0 && (
        <div className="grid-4" style={{ marginBottom:20 }}>
          {dashData.kpis.map((k,i) => (
            <StatCard key={i} label={k.label} value={k.value} sub={k.sub} color={k.color} />
          ))}
        </div>
      )}

      {/* Agent panels */}
      <div className="grid-2" style={{ marginBottom:16 }}>
        <AgentPanel icon="🎨" bg="rgba(0,212,255,0.1)" name="DesignBot" role="Visualization Design Agent"
          status={agentStatus.design||'idle'} output={agentOutputs.design||''}
          onRun={runDesignBot} runLabel="Design Charts"
        />
        <AgentPanel icon="📈" bg="rgba(189,147,249,0.1)" name="DashBot" role="Dashboard Builder Agent"
          status={agentStatus.dash||'idle'} output={agentOutputs.dash||''}
          onRun={runDashBot} runLabel="Build Dashboard"
        />
      </div>

      <div style={{ display:'flex', gap:10, marginBottom:20 }}>
        <button className="btn btn-primary" onClick={runBothAgents} disabled={agentStatus.design==='thinking'||agentStatus.dash==='thinking'}>
          ⚡ Run Both Agents
        </button>
        <button className="btn btn-secondary" onClick={fetchDash} disabled={loading}>
          {loading ? <><span className="spinner" /> Loading…</> : '🔄 Refresh Charts'}
        </button>
        <button className="btn btn-ghost" onClick={()=>navigate('/insights')}>💡 View AI Insights →</button>
      </div>

      {/* Charts grid */}
      {loading ? (
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:280, gap:12, fontFamily:'var(--font-mono)', fontSize:13, color:'var(--text-3)' }}>
          <span className="spinner" /> Building charts…
        </div>
      ) : (
        <div className="grid-2">
          {dashData?.charts?.map(chart => <ChartBox key={chart.id} chart={chart} />)}
          {!dashData?.charts?.length && (
            <div className="chart-box" style={{ textAlign:'center', padding:48, color:'var(--text-3)', fontFamily:'var(--font-mono)', fontSize:13 }}>
              Click "Refresh Charts" to build your dashboard
            </div>
          )}
        </div>
      )}
    </div>
  )
}
