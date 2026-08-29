import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export const LoginForm = () => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = await login(email, password)
    if (data.token) {
      navigate('/')
    } else {
      alert(data.error || 'Error de login')
    }
  }

  return <div className="auth-page"><section className="auth-card"><div className="auth-brand"><span className="brand-mark">$</span> SaldoClaro</div><h1>Bienvenido de nuevo</h1><p>Organiza tu dinero con claridad, mes a mes.</p><form className="auth-form" onSubmit={handleSubmit}><div className="field"><label htmlFor="email">Correo electrónico</label><input id="email" type="email" placeholder="tu@correo.com" value={email} onChange={e => setEmail(e.target.value)} required /></div><div className="field"><label htmlFor="password">Contraseña</label><input id="password" type="password" placeholder="Tu contraseña" value={password} onChange={e => setPassword(e.target.value)} required /></div><button className="button-primary" type="submit">Iniciar sesión</button></form><p className="auth-switch">¿Aún no tienes cuenta? <a href="/register">Crear una cuenta</a></p></section></div>
}