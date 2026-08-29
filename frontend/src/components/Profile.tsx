import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export const Profile = () => {
  const { user, token } = useAuth()

  if (!token) {
    return <Navigate to="/login" replace />
  }

  if (!user) return <div style={{ padding: '40px', textAlign: 'center' }}>Cargando perfil...</div>

  return <div className="page-wrap"><p className="eyebrow">Cuenta</p><h1 className="page-title">Tu perfil</h1><p className="page-intro">Consulta los datos de tu cuenta personal.</p><section className="panel profile-card"><div className="profile-hero"><span className="profile-avatar">{user.name.charAt(0).toUpperCase()}</span><div><h2>{user.name}</h2><p>Cuenta personal</p></div></div><dl className="profile-detail"><dt>Nombre completo</dt><dd>{user.name}</dd><dt>Correo electrónico</dt><dd>{user.email}</dd></dl></section></div>
}
