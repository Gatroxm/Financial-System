import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

const monthNames = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
]

const categoriesByType = {
  income: ['Salario', 'Honorarios', 'Ventas', 'Otros ingresos'],
  expense: ['Arriendo', 'Mercado', 'Transporte', 'Servicios', 'Otros gastos']
}

type TransactionFormProps = {
  editId?: string
  initialData?: {
    type?: 'income' | 'expense'
    category?: string
    amount?: number | string
    description?: string
    month?: number
    year?: number
  }
}

export const TransactionForm = ({ editId, initialData }: TransactionFormProps) => {
  const { id } = useParams<{ id: string }>()
  const transactionId = editId || id
  const [form, setForm] = useState({
    type: initialData?.type || 'expense',
    category: initialData?.category || '',
    amount: initialData?.amount || '',
    description: initialData?.description || '',
    month: initialData?.month || new Date().getMonth() + 1,
    year: initialData?.year || new Date().getFullYear()
  })
  const { token } = useAuth()
  const navigate = useNavigate()
  const submitUrl = transactionId ? `/api/transactions/${transactionId}` : '/api/transactions'
  const method = transactionId ? 'PUT' : 'POST'

  useEffect(() => {
    if (!transactionId || !token) return

    fetch(`/api/transactions/${transactionId}`, {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then(res => {
        if (!res.ok) throw new Error('No se pudo cargar la transacción')
        return res.json()
      })
      .then(data => setForm({
        type: data.type,
        category: data.category,
        amount: data.amount,
        description: data.description || '',
        month: data.month,
        year: data.year
      }))
      .catch(err => alert(err.message))
  }, [token, transactionId])

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setForm({
      ...form,
      [name]: name === 'month' || name === 'year' ? Number(value) : value,
      ...(name === 'type' ? { category: '' } : {})
    })
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (!token) return alert('Debe iniciar sesión')
    await fetch(submitUrl, {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify(form)
    })
    navigate('/')
  }

  return (
    <div style={{ maxWidth: '400px', padding: '20px', margin: '0 auto' }}>
      <h2>{transactionId ? 'Editar Transacción' : 'Nueva Transacción'}</h2>
      <form onSubmit={handleSubmit}>
        <label htmlFor="type">Movimiento</label>
        <select id="type" style={{ width: '100%', padding: '8px', marginBottom: '8px' }} name="type" value={form.type} onChange={handleChange}>
          <option value="income">Ingreso</option>
          <option value="expense">Gasto</option>
        </select>
        <label htmlFor="category">Categoría</label>
        <select id="category" style={{ width: '100%', padding: '8px', marginBottom: '8px' }} name="category" value={form.category} onChange={handleChange} required>
          <option value="" disabled>Selecciona una categoría</option>
          {categoriesByType[form.type].map(category => <option key={category} value={category}>{category}</option>)}
          {form.category && !categoriesByType[form.type].includes(form.category) && <option value={form.category}>{form.category}</option>}
        </select>
        <input style={{ width: '100%', padding: '8px', marginBottom: '8px' }} type="number" name="amount" placeholder="Monto" value={form.amount} onChange={handleChange} required />
        <input style={{ width: '100%', padding: '8px', marginBottom: '8px' }} type="text" name="description" placeholder="Descripción" value={form.description} onChange={handleChange} />
        <label htmlFor="month">Mes</label>
        <select id="month" style={{ width: '100%', padding: '8px', marginBottom: '8px' }} name="month" value={form.month} onChange={handleChange}>
          {monthNames.map((month, i) => <option key={month} value={i + 1}>{month}</option>)}
        </select>
        <label htmlFor="year">Año</label>
        <select id="year" style={{ width: '100%', padding: '8px', marginBottom: '8px' }} name="year" value={form.year} onChange={handleChange}>
          {[...Array(5)].map((_, i) => <option key={i} value={new Date().getFullYear() - i}>{new Date().getFullYear() - i}</option>)}
        </select>
        <button style={{ width: '100%', padding: '8px', marginTop: '10px' }} type="submit">{transactionId ? 'Actualizar' : 'Guardar'}</button>
      </form>
    </div>
  )
}