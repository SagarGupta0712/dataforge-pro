import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AppProvider } from './context/AppContext'
import Header  from './components/layout/Header'
import Sidebar from './components/layout/Sidebar'
import Home      from './pages/Home'
import Ingest    from './pages/Ingest'
import Clean     from './pages/Clean'
import EDA       from './pages/EDA'
import Dashboard from './pages/Dashboard'
import Insights  from './pages/Insights'
import './styles/globals.css'
import './styles/app.css'

function AppShell() {
  return (
    <>
      <Header />
      <div className="app-layout">
        <Sidebar />
        <main className="main-content">
          <Routes>
            <Route path="/"          element={<Home />} />
            <Route path="/ingest"    element={<Ingest />} />
            <Route path="/clean"     element={<Clean />} />
            <Route path="/eda"       element={<EDA />} />
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/insights"  element={<Insights />} />
          </Routes>
        </main>
      </div>
      <Toaster
        position="bottom-right"
        toastOptions={{
          style: { background:'#1c2330', color:'#e8edf3', border:'1px solid #2a3545', fontFamily:'JetBrains Mono, monospace', fontSize:12 },
          success: { iconTheme: { primary:'#00e676', secondary:'#080b0f' } },
          error:   { iconTheme: { primary:'#ff4757', secondary:'#080b0f' } },
        }}
      />
    </>
  )
}

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <AppShell />
      </BrowserRouter>
    </AppProvider>
  )
}
