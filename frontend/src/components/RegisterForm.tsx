import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export const RegisterForm = () => {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const { register } = useAuth()
  const navigate = useNavigate()

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const data = await register(name, email, password)
    if (data.token) {
      navigate('/')
    } else {
      alert(data.error || 'Error al registrarse')
    }
  }

  return <div className="auth-page"><section className="auth-card"><div className="auth-brand"><span className="brand-mark">$</span> SaldoClaro</div><h1>Crea tu cuenta</h1><p>Empieza a ordenar tus finanzas personales.</p><form className="auth-form" onSubmit={handleSubmit}><div className="field"><label htmlFor="name">Nombre</label><input id="name" type="text" placeholder="Tu nombre" value={name} onChange={e => setName(e.target.value)} required /></div><div className="field"><label htmlFor="email">Correo electrónico</label><input id="email" type="email" placeholder="tu@correo.com" value={email} onChange={e => setEmail(e.target.value)} required /></div><div className="field"><label htmlFor="password">Contraseña</label><input id="password" type="password" placeholder="Crea una contraseña" value={password} onChange={e => setPassword(e.target.value)} required /></div><button className="button-primary" type="submit">Crear cuenta</button></form><p className="auth-switch">¿Ya tienes cuenta? <a href="/login">Iniciar sesión</a></p></section></div>
}