import { BrowserRouter as Router, Routes, Route, NavLink, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from './context/AuthContext'
import { Dashboard } from './components/Dashboard'
import { LoginForm } from './components/LoginForm'
import { RegisterForm } from './components/RegisterForm'
import { Profile } from './components/Profile'

function App() {
  const { token, logout } = useAuth()
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const checkAuth = async () => {
      if (token) {
        const res = await fetch('/api/auth/me', {
          headers: { Authorization: `Bearer ${token}` }
        })
        const data = await res.json()
        if (!data.user) logout()
      }
      setIsLoading(false)
    }
    checkAuth()
  }, [token, logout])

  if (isLoading) return <div>Cargando...</div>

  return <Router><Routes>
    <Route path="/login" element={<LoginForm />} />
    <Route path="/register" element={<RegisterForm />} />
    <Route path="*" element={token ? <AdminShell /> : <Navigate to="/login" replace />} />
  </Routes></Router>
}

const AdminShell = () => {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark">$</span><span>SaldoClaro</span></div>
      <div className="workspace-label">ADMINISTRACIÓN</div>
      <nav className="side-nav">
        <NavLink to="/" end className={({ isActive }) => isActive ? 'side-link active' : 'side-link'}><span>▦</span> Meses</NavLink>
        <NavLink to="/perfil" className={({ isActive }) => isActive ? 'side-link active' : 'side-link'}><span>◉</span> Perfil</NavLink>
      </nav>
      <div className="sidebar-footer">
        <div className="user-mini"><span className="avatar">{user?.name?.charAt(0).toUpperCase()}</span><div><strong>{user?.name}</strong><small>Cuenta personal</small></div></div>
        <button className="logout-link" onClick={() => { logout(); navigate('/login') }}>Salir de la cuenta <span>↗</span></button>
      </div>
    </aside>
    <main className="main-content">
      <header className="topbar"><div className="breadcrumb">Panel <span>/</span> {location.pathname === '/perfil' ? 'Perfil' : 'Meses'}</div><div className="status-dot"><i /> Datos sincronizados</div></header>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/perfil" element={<Profile />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </main>
  </div>
}

export default App