import { useCallback, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDropzone } from 'react-dropzone'
import toast from 'react-hot-toast'
import { useApp } from '../context/AppContext'
import { uploadFile } from '../services/api'
import DataTable from '../components/ui/DataTable'
import StatCard from '../components/ui/StatCard'

// ── Demo data generators ───────────────────────────────────────────────────────
function genSales() {
  const regions = ['North','South','East','West','Central']
  const products = ['Widget A','Widget B','Gadget X','Gadget Y','Premium Z']
  const reps = ['Alice','Bob','Carol','Dave','Eve','Frank']
  const rows = []
  for (let i = 0; i < 500; i++) {
    const mon = String(Math.floor(Math.random()*12)+1).padStart(2,'0')
    const day = String(Math.floor(Math.random()*28)+1).padStart(2,'0')
    rows.push({
      order_id: `ORD-${String(1000+i).padStart(5,'0')}`,
      date: `2024-${mon}-${day}`,
      region: regions[i%regions.length],
      product: products[i%products.length],
      rep: i%12===0 ? '' : reps[i%reps.length],
      quantity: Math.floor(Math.random()*50)+1,
      unit_price: +(Math.random()*200+10).toFixed(2),
      revenue: i%8===0 ? 99999 : +(Math.random()*5000+100).toFixed(2),
      discount_pct: Math.random()>0.7 ? +(Math.random()*30).toFixed(1) : 0,
      customer_rating: Math.random()>0.05 ? +(Math.random()*2+3).toFixed(1) : '',
    })
  }
  for(let i=0;i<12;i++) rows.push({...rows[i]})
  return rows
}
function genHR() {
  const depts = ['Engineering','Marketing','Sales','HR','Finance']
  const roles  = ['Junior','Mid','Senior','Lead','Manager']
  const rows = []
  for(let i=0;i<200;i++) rows.push({
    emp_id: `E${1000+i}`,
    department: depts[i%depts.length],
    role: roles[i%roles.length],
    salary: i%10===0 ? '' : Math.floor(Math.random()*80000+30000),
    age: i%15===0 ? 200 : Math.floor(Math.random()*35+22),
    tenure_years: Math.floor(Math.random()*12),
    performance_score: +(Math.random()*4+1).toFixed(1),
    remote: Math.random()>0.5?'Yes':'No',
    hire_date: `202${Math.floor(Math.random()*4)}-0${Math.floor(Math.random()*9)+1}-01`,
  })
  return rows
}
function genEcom() {
  const cats = ['Electronics','Clothing','Books','Sports','Home']
  const statuses = ['Delivered','Shipped','Processing','Cancelled']
  const rows = []
  for(let i=0;i<350;i++) rows.push({
    order_id: `EC${5000+i}`,
    customer_id: `C${Math.floor(Math.random()*100+1)}`,
    category: cats[i%cats.length],
    product: `Product ${Math.floor(Math.random()*50+1)}`,
    quantity: Math.floor(Math.random()*5)+1,
    price: +(Math.random()*300+5).toFixed(2),
    total: i%7===0 ? null : +(Math.random()*500+10).toFixed(2),
    status: statuses[i%statuses.length],
    shipping_days: Math.floor(Math.random()*14)+1,
    rating: Math.random()>0.15 ? +(Math.random()*4+1).toFixed(1) : '',
    country: ['US','UK','IN','DE','FR','CA'][i%6],
    order_date: `2024-${String(Math.floor(Math.random()*12)+1).padStart(2,'0')}-15`,
  })
  return rows
}

function rowsToCSV(rows) {
  if(!rows.length) return ''
  const cols = Object.keys(rows[0])
  const lines = [cols.join(',')]
  rows.forEach(r => lines.push(cols.map(c => JSON.stringify(r[c]??'')).join(',')))
  return lines.join('\n')
}

function csvToFile(csv, name) {
  return new File([csv], name, { type: 'text/csv' })
}

export default function Ingest() {
  const navigate = useNavigate()
  const { setSessionId, setFileName, setIngestMeta } = useApp()
  const [uploading, setUploading] = useState(false)
  const [progress, setProgress] = useState(0)
  const [meta, setMeta] = useState(null)

  const processFile = useCallback(async (file) => {
    setUploading(true); setProgress(0); setMeta(null)
    const tid = toast.loading(`Uploading ${file.name}…`)
    try {
      const { data } = await uploadFile(file, e => setProgress(Math.round(e.loaded/e.total*100)))
      setSessionId(data.session_id)
      setFileName(data.file_name)
      setIngestMeta(data)
      setMeta(data)
      toast.success(`✅ Loaded ${data.rows.toLocaleString()} rows · ${data.columns} columns`, { id: tid })
    } catch (e) {
      toast.error(e.response?.data?.detail || 'Upload failed', { id: tid })
    } finally { setUploading(false) }
  }, [setSessionId, setFileName, setIngestMeta])

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: files => files[0] && processFile(files[0]),
    accept: { 'text/csv': ['.csv'], 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet': ['.xlsx'], 'application/vnd.ms-excel': ['.xls'], 'application/json': ['.json'], 'text/tab-separated-values': ['.tsv'] },
    multiple: false,
  })

  const loadDemo = async (type) => {
    const demos = { sales: [genSales,'sales_data_2024.csv'], hr: [genHR,'hr_employees.csv'], ecom: [genEcom,'ecommerce_orders.csv'] }
    const [gen, name] = demos[type]
    const file = csvToFile(rowsToCSV(gen()), name)
    await processFile(file)
  }

  return (
    <div className="fade-in">
      <div className="page-header">
        <div className="page-title">Data Ingest</div>
        <div className="page-subtitle">// Upload CSV · Excel · JSON · TSV — or try a demo dataset</div>
      </div>

      {/* Upload zone */}
      <div {...getRootProps()} className={`upload-zone${isDragActive ? ' dragover' : ''}`}>
        <input {...getInputProps()} />
        <div style={{ fontSize: 44, marginBottom: 14 }}>📂</div>
        <div className="upload-zone-title">{isDragActive ? 'Drop it!' : 'Drop your data file here'}</div>
        <div className="upload-zone-sub">or click to browse — up to 50 MB</div>
        <div className="type-pills">
          {['CSV','.xlsx','.xls','JSON','TSV'].map(t => <span key={t} className="type-pill">{t}</span>)}
        </div>
      </div>

      {uploading && (
        <div style={{ marginTop: 14 }}>
          <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--text-3)', marginBottom: 6 }}>Uploading… {progress}%</div>
          <div className="progress-track"><div className="progress-bar" style={{ width: `${progress}%` }} /></div>
        </div>
      )}

      {/* Divider */}
      <div style={{ display:'flex', alignItems:'center', gap:12, margin:'16px 0' }}>
        <div style={{ flex:1, height:1, background:'var(--border)' }} />
        <span style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-3)' }}>or try a demo dataset</span>
        <div style={{ flex:1, height:1, background:'var(--border)' }} />
      </div>

      {/* Demo cards */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        {[
          { key:'sales', icon:'🛍️', title:'Sales Analytics',   meta:'500 rows · 10 cols', sub:'Revenue, regions, dates, reps' },
          { key:'hr',    icon:'👥', title:'HR Employee Data',  meta:'200 rows · 9 cols',  sub:'Salaries, departments, tenure' },
          { key:'ecom',  icon:'📦', title:'E-Commerce Orders', meta:'350 rows · 12 cols', sub:'Products, customers, shipping' },
        ].map(d => (
          <div key={d.key} className="card" style={{ cursor:'pointer', transition:'all 0.15s' }}
            onClick={() => loadDemo(d.key)}
            onMouseEnter={e => e.currentTarget.style.borderColor='var(--cyan)'}
            onMouseLeave={e => e.currentTarget.style.borderColor='var(--border)'}
          >
            <div className="card-title">Demo Dataset</div>
            <div style={{ fontSize:26, marginBottom:8 }}>{d.icon}</div>
            <div style={{ fontSize:13, fontWeight:700, marginBottom:4 }}>{d.title}</div>
            <div style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-3)' }}>{d.meta}<br/>{d.sub}</div>
          </div>
        ))}
      </div>

      {/* Preview */}
      {meta && (
        <div className="fade-in">
          <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16, flexWrap:'wrap' }}>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:15, fontWeight:700 }}>{meta.file_name}</div>
              <div style={{ fontFamily:'var(--font-mono)', fontSize:11, color:'var(--text-3)' }}>{meta.rows.toLocaleString()} rows · {meta.columns} columns</div>
            </div>
            <span className="tag tag-green">Loaded</span>
            <button className="btn btn-primary btn-sm" onClick={() => navigate('/clean')}>Proceed to Clean →</button>
          </div>

          <div className="grid-4" style={{ marginBottom:16 }}>
            <StatCard label="Total Rows"    value={meta.rows.toLocaleString()}    color="cyan"   />
            <StatCard label="Columns"       value={meta.columns}                  color="amber"  />
            <StatCard label="Null Cells"    value={meta.column_stats.reduce((a,c)=>a+c.null_count,0).toLocaleString()} color="red" />
            <StatCard label="Data Types"    value={new Set(meta.column_stats.map(c=>c.dtype)).size} color="purple" sub="unique dtypes" />
          </div>

          <DataTable rows={meta.preview} />
        </div>
      )}
    </div>
  )
}
