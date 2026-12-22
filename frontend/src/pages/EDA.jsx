import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { getEDA } from '../services/api'
import StatCard from '../components/ui/StatCard'
import ChartBox from '../components/charts/ChartBox'

export default function EDA() {
  const navigate = useNavigate()
  const { sessionId, setEdaData, edaData } = useApp()
  const [tab, setTab]     = useState('summary')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!sessionId || edaData) return
    setLoading(true)
    getEDA(sessionId).then(r => { setEdaData(r.data) }).catch(()=>{}).finally(()=>setLoading(false))
  }, [sessionId])

  if (!sessionId) return (
    <div className="fade-in" style={{ textAlign:'center', padding:'80px 20px', color:'var(--text-3)', fontFamily:'var(--font-mono)', fontSize:13 }}>
      No data loaded. <span style={{ color:'var(--cyan)', cursor:'pointer' }} onClick={()=>navigate('/ingest')}>Upload a file first →</span>
    </div>
  )

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:320, gap:12, fontFamily:'var(--font-mono)', fontSize:13, color:'var(--text-3)' }}>
      <span className="spinner" /> Computing EDA…
    </div>
  )

  const d = edaData
  if (!d) return null

  const numCols = d.numeric_summaries.length
  const catCols = d.categorical_summaries.length
  const totalRows = d.numeric_summaries[0]?.count ?? '—'

  // Build histogram chart objects
  const histCharts = d.histograms.map(h => ({
    id: h.column, type:'bar', title: h.column, subtitle:'Distribution histogram',
    labels: h.bins.map(b => b.toFixed(1)),
    datasets: [{ label: h.column, data: h.frequencies, backgroundColor:'rgba(0,212,255,0.4)', borderColor:'rgba(0,212,255,0.8)' }]
  }))

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-title">Exploratory Data Analysis</div>
        <div className="page-subtitle">// Statistical summaries · Distributions · Correlations</div>
      </div>

      <div className="grid-4" style={{ marginBottom:20 }}>
        <StatCard label="Numeric Cols"    value={numCols} color="cyan"   sub="quantitative fields" />
        <StatCard label="Categorical Cols"value={catCols} color="amber"  sub="qualitative fields" />
        <StatCard label="Outlier Columns" value={d.numeric_summaries.filter(s=>s.outlier_pct>10).length} color="red" sub=">10% outlier rate" />
        <StatCard label="Correlations"    value={d.correlation?.columns.length??0} color="purple" sub="numeric columns mapped" />
      </div>

      {/* Tabs */}
      <div className="tabs">
        {[['summary','Summary Stats'],['dist','Distributions'],['corr','Correlations'],['outliers','Outliers']].map(([id,label])=>(
          <button key={id} className={`tab${tab===id?' active':''}`} onClick={()=>setTab(id)}>{label}</button>
        ))}
      </div>

      {/* Summary */}
      {tab === 'summary' && (
        <div>
          {d.numeric_summaries.length > 0 && (
            <div style={{ marginBottom:20 }}>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-3)', marginBottom:10 }}>NUMERIC COLUMNS</div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Column</th><th>Count</th><th>Mean</th><th>Std</th><th>Min</th><th>Q25</th><th>Median</th><th>Q75</th><th>Max</th><th>Outliers</th></tr></thead>
                  <tbody>
                    {d.numeric_summaries.map(s => (
                      <tr key={s.column}>
                        <td style={{ color:'var(--cyan)', fontWeight:700 }}>{s.column}</td>
                        <td>{s.count.toLocaleString()}</td>
                        <td>{s.mean.toFixed(2)}</td>
                        <td>{s.std.toFixed(2)}</td>
                        <td>{s.min.toFixed(2)}</td>
                        <td>{s.q25.toFixed(2)}</td>
                        <td>{s.median.toFixed(2)}</td>
                        <td>{s.q75.toFixed(2)}</td>
                        <td>{s.max.toFixed(2)}</td>
                        <td><span className={`tag ${s.outlier_pct>10?'tag-red':s.outlier_pct>5?'tag-amber':'tag-green'}`}>{s.outlier_pct.toFixed(1)}%</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
          {d.categorical_summaries.length > 0 && (
            <div>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-3)', marginBottom:10 }}>CATEGORICAL COLUMNS</div>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>Column</th><th>Unique</th><th>Nulls</th><th>Top Values</th></tr></thead>
                  <tbody>
                    {d.categorical_summaries.map(s => (
                      <tr key={s.column}>
                        <td style={{ color:'var(--amber)', fontWeight:700 }}>{s.column}</td>
                        <td>{s.unique_count}</td>
                        <td className={s.null_count>0?'null-cell':''}>{s.null_count}</td>
                        <td style={{ maxWidth:280 }}>{Object.entries(s.top_values).slice(0,4).map(([k,v])=>`${k}: ${v}`).join(' · ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Distributions */}
      {tab === 'dist' && (
        <div className="grid-2">
          {histCharts.map(c => <ChartBox key={c.id} chart={c} />)}
          {histCharts.length === 0 && <div style={{ color:'var(--text-3)', fontFamily:'var(--font-mono)', fontSize:12, padding:16 }}>No numeric columns found</div>}
        </div>
      )}

      {/* Correlations */}
      {tab === 'corr' && (
        <div className="chart-box">
          <div className="chart-title">Correlation Heatmap</div>
          <div className="chart-subtitle">Numeric columns only — Pearson r coefficient</div>
          {d.correlation ? (
            <div style={{ overflowX:'auto' }}>
              <table style={{ borderCollapse:'separate', borderSpacing:3 }}>
                <thead>
                  <tr>
                    <th style={{ background:'transparent', border:'none' }}></th>
                    {d.correlation.columns.map(c=><th key={c} style={{ fontSize:10, padding:'3px 8px', whiteSpace:'nowrap', maxWidth:80, overflow:'hidden', textOverflow:'ellipsis', color:'var(--text-3)' }}>{c}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {d.correlation.columns.map((row,ri) => (
                    <tr key={row}>
                      <td style={{ fontFamily:'var(--font-mono)', fontSize:10, color:'var(--text-2)', padding:'2px 8px', whiteSpace:'nowrap' }}>{row}</td>
                      {d.correlation.matrix[ri].map((v,ci) => {
                        const intensity = Math.abs(v)
                        const color = v>0 ? `rgba(0,212,255,${intensity*0.85})` : `rgba(255,71,87,${intensity*0.85})`
                        return <td key={ci} title={`${row} vs ${d.correlation.columns[ci]}: ${v.toFixed(3)}`} style={{ background:color, width:38, height:38, textAlign:'center', fontFamily:'var(--font-mono)', fontSize:9, color:'rgba(255,255,255,0.9)', borderRadius:3, minWidth:38 }}>{v.toFixed(2)}</td>
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <div style={{ color:'var(--text-3)', fontFamily:'var(--font-mono)', fontSize:12, padding:16 }}>Need ≥ 2 numeric columns</div>}
        </div>
      )}

      {/* Outliers */}
      {tab === 'outliers' && (
        <div className="card">
          <div className="card-title">Outlier Detection (IQR Method)</div>
          {d.numeric_summaries.map(s => (
            <div key={s.column} className="col-bar-row">
              <div className="col-bar-name" title={s.column}>{s.column}</div>
              <div className="col-bar-track">
                <div className="col-bar-fill" style={{ width:`${Math.min(s.outlier_pct,100)}%`, background: s.outlier_pct>10?'var(--red)':s.outlier_pct>5?'var(--amber)':'var(--cyan)' }} />
              </div>
              <div className="col-bar-pct">{s.outlier_pct.toFixed(1)}%</div>
              <span className={`tag ${s.outlier_pct>10?'tag-red':s.outlier_pct>5?'tag-amber':'tag-green'}`} style={{ flexShrink:0 }}>{s.outlier_count} outliers</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
