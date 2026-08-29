import { useEffect, useState, type FormEvent } from 'react'
import { useAuth } from '../context/AuthContext'

type Transaction = { _id: string; category: string; amount: number; description?: string; date: string }
type Month = { _id: string; name: string; month: number; year: number; incomeSource: string; incomeAmount: number; transactions: Transaction[] }

const monthNames = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre']
const categories = ['Arriendo', 'Mercado', 'Transporte', 'Servicios', 'Salud', 'Educación', 'Ocio', 'Otros gastos']
const money = (amount: number) => amount.toLocaleString('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })

export const Dashboard = () => {
  const { token } = useAuth()
  const [months, setMonths] = useState<Month[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [showMonthForm, setShowMonthForm] = useState(false)
  const [showExpenseForm, setShowExpenseForm] = useState(false)
  const [editingMonthId, setEditingMonthId] = useState<string | null>(null)
  const [editingExpenseId, setEditingExpenseId] = useState<string | null>(null)
  const [monthForm, setMonthForm] = useState({ name: '', month: new Date().getMonth() + 1, year: new Date().getFullYear(), incomeSource: 'Salario', incomeAmount: '' })
  const [expenseForm, setExpenseForm] = useState({ category: '', amount: '', description: '' })
  const selectedMonth = months.find(month => month._id === selectedId) || months[0]
  const expenses = selectedMonth?.transactions.reduce((sum, transaction) => sum + Number(transaction.amount), 0) || 0
  const balance = (selectedMonth?.incomeAmount || 0) - expenses

  const loadMonths = async () => {
    if (!token) return
    const response = await fetch('/api/months', { headers: { Authorization: `Bearer ${token}` } })
    const data = await response.json()
    const nextMonths = Array.isArray(data) ? data : []
    setMonths(nextMonths)
    setSelectedId(current => nextMonths.some(month => month._id === current) ? current : nextMonths[0]?._id || '')
  }

  useEffect(() => { loadMonths().catch(error => console.error(error)) }, [token])

  const saveMonth = async (event: FormEvent) => {
    event.preventDefault()
    const response = await fetch(editingMonthId ? `/api/months/${editingMonthId}` : '/api/months', { method: editingMonthId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ ...monthForm, incomeAmount: Number(monthForm.incomeAmount) }) })
    const data = await response.json()
    if (!response.ok) return alert(data.error || 'No se pudo crear el mes')
    setMonths(current => editingMonthId ? current.map(month => month._id === editingMonthId ? { ...month, ...data } : month) : [data, ...current])
    setSelectedId(data._id)
    setShowMonthForm(false)
    setEditingMonthId(null)
    setMonthForm({ name: '', month: new Date().getMonth() + 1, year: new Date().getFullYear(), incomeSource: 'Salario', incomeAmount: '' })
  }

  const openMonthEditor = () => {
    if (!selectedMonth) return
    setEditingMonthId(selectedMonth._id)
    setMonthForm({ name: selectedMonth.name, month: selectedMonth.month, year: selectedMonth.year, incomeSource: selectedMonth.incomeSource, incomeAmount: String(selectedMonth.incomeAmount) })
    setShowMonthForm(true)
  }

  const saveExpense = async (event: FormEvent) => {
    event.preventDefault()
    if (!selectedMonth) return
    const response = await fetch(editingExpenseId ? `/api/transactions/${editingExpenseId}` : '/api/transactions', { method: editingExpenseId ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ ...expenseForm, type: 'expense', monthId: selectedMonth._id, amount: Number(expenseForm.amount) }) })
    const data = await response.json()
    if (!response.ok) return alert(data.error || 'No se pudo guardar el gasto')
    setMonths(current => current.map(month => month._id === selectedMonth._id ? { ...month, transactions: editingExpenseId ? month.transactions.map(transaction => transaction._id === editingExpenseId ? data : transaction) : [data, ...month.transactions] } : month))
    setShowExpenseForm(false)
    setEditingExpenseId(null)
    setExpenseForm({ category: '', amount: '', description: '' })
  }

  const openExpenseEditor = (transaction: Transaction) => {
    setEditingExpenseId(transaction._id)
    setExpenseForm({ category: transaction.category, amount: String(transaction.amount), description: transaction.description || '' })
    setShowExpenseForm(true)
  }

  const deleteExpense = async (id: string) => {
    if (!selectedMonth || !confirm('¿Eliminar este gasto?')) return
    await fetch(`/api/transactions/${id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } })
    setMonths(current => current.map(month => month._id === selectedMonth._id ? { ...month, transactions: month.transactions.filter(transaction => transaction._id !== id) } : month))
  }

  return <div className="page-wrap">
    <div className="toolbar"><div><p className="eyebrow">Control financiero</p><h1 className="page-title">Tus meses</h1><p className="page-intro">Organiza tus ingresos y gastos, un mes a la vez.</p></div><button className="button-primary" onClick={() => setShowMonthForm(true)}><span>＋</span> Crear nuevo mes</button></div>
    {months.length > 0 && <>
      <div className="month-select"><label htmlFor="month-filter">MES ACTIVO</label><select id="month-filter" value={selectedMonth?._id || ''} onChange={event => setSelectedId(event.target.value)}>{months.map(month => <option key={month._id} value={month._id}>{month.name} · {month.year}</option>)}</select></div>
      <div className="summary-grid">
        <div className="summary-card income"><span className="summary-label">Ingreso de {selectedMonth.name}</span><strong className="summary-value">{money(selectedMonth.incomeAmount)}</strong><small className="panel-note">{selectedMonth.incomeSource}</small></div>
        <div className="summary-card expense"><span className="summary-label">Dinero gastado</span><strong className="summary-value">{money(expenses)}</strong><small className="panel-note">{selectedMonth.transactions.length} movimientos</small></div>
        <div className="summary-card balance"><span className="summary-label">Dinero sobrante</span><strong className="summary-value">{money(balance)}</strong><small className="panel-note">Disponible este mes</small></div>
      </div>
      <section className="panel"><div className="panel-head"><div><h2 className="panel-title">Gastos de {selectedMonth.name}</h2><span className="panel-note">{monthNames[selectedMonth.month - 1]} {selectedMonth.year}</span></div><div className="panel-actions"><button className="button-secondary" onClick={openMonthEditor}>Editar mes</button><button className="button-primary" onClick={() => { setEditingExpenseId(null); setExpenseForm({ category: '', amount: '', description: '' }); setShowExpenseForm(true) }}><span>＋</span> Añadir gasto</button></div></div>
        {selectedMonth.transactions.length ? selectedMonth.transactions.map(transaction => <div className="transaction-row" key={transaction._id}><div><div className="transaction-name">{transaction.category}</div><div className="transaction-description">{transaction.description || 'Sin descripción'}</div></div><div className="transaction-date">{new Date(transaction.date).toLocaleDateString('es-CO')}</div><div className="transaction-amount">-{money(Number(transaction.amount))}</div><button className="delete-button" title="Editar gasto" onClick={() => openExpenseEditor(transaction)}>✎</button><button className="delete-button" title="Eliminar gasto" onClick={() => deleteExpense(transaction._id)}>×</button></div>) : <div className="empty-state"><strong>Aún no hay gastos registrados</strong>Agrega el primero para empezar a controlar tu mes.</div>}
      </section>
    </>}
    {!months.length && <section className="panel empty-state"><strong>Comienza creando tu primer mes</strong>Define tu ingreso mensual y luego registra cada gasto.</section>}
    {showMonthForm && <div className="modal-backdrop"><form className="modal form-panel" onSubmit={saveMonth}><div className="panel-head"><h2 className="panel-title">{editingMonthId ? 'Editar mes' : 'Crear un mes'}</h2><button type="button" className="delete-button" onClick={() => { setShowMonthForm(false); setEditingMonthId(null) }}>×</button></div><div className="form-grid"><div className="field full"><label htmlFor="month-name">Nombre del mes</label><input id="month-name" placeholder="Ej. Agosto" value={monthForm.name} onChange={event => setMonthForm({ ...monthForm, name: event.target.value })} required /></div><div className="field"><label htmlFor="month-number">Mes</label><select id="month-number" value={monthForm.month} onChange={event => setMonthForm({ ...monthForm, month: Number(event.target.value) })}>{monthNames.map((name, index) => <option key={name} value={index + 1}>{name}</option>)}</select></div><div className="field"><label htmlFor="month-year">Año</label><input id="month-year" type="number" min="2020" value={monthForm.year} onChange={event => setMonthForm({ ...monthForm, year: Number(event.target.value) })} required /></div><div className="field"><label htmlFor="income-source">Origen del ingreso</label><input id="income-source" placeholder="Ej. Salario o dinero del mes pasado" value={monthForm.incomeSource} onChange={event => setMonthForm({ ...monthForm, incomeSource: event.target.value })} required /></div><div className="field"><label htmlFor="income-amount">Ingreso total</label><input id="income-amount" type="number" min="0" placeholder="$ 0" value={monthForm.incomeAmount} onChange={event => setMonthForm({ ...monthForm, incomeAmount: event.target.value })} required /></div></div><div className="form-actions"><button type="button" className="button-secondary" onClick={() => { setShowMonthForm(false); setEditingMonthId(null) }}>Cancelar</button><button className="button-primary">{editingMonthId ? 'Guardar cambios' : 'Guardar mes'}</button></div></form></div>}
    {showExpenseForm && <div className="modal-backdrop"><form className="modal form-panel" onSubmit={saveExpense}><div className="panel-head"><h2 className="panel-title">{editingExpenseId ? 'Editar gasto' : 'Añadir gasto'}</h2><button type="button" className="delete-button" onClick={() => { setShowExpenseForm(false); setEditingExpenseId(null) }}>×</button></div><div className="form-grid"><div className="field"><label htmlFor="expense-category">Categoría</label><select id="expense-category" value={expenseForm.category} onChange={event => setExpenseForm({ ...expenseForm, category: event.target.value })} required><option value="" disabled>Selecciona una</option>{categories.map(category => <option key={category}>{category}</option>)}</select></div><div className="field"><label htmlFor="expense-amount">Monto</label><input id="expense-amount" type="number" min="0" placeholder="$ 0" value={expenseForm.amount} onChange={event => setExpenseForm({ ...expenseForm, amount: event.target.value })} required /></div><div className="field full"><label htmlFor="expense-description">Descripción</label><input id="expense-description" placeholder="Ej. Compra del supermercado" value={expenseForm.description} onChange={event => setExpenseForm({ ...expenseForm, description: event.target.value })} /></div></div><div className="form-actions"><button type="button" className="button-secondary" onClick={() => { setShowExpenseForm(false); setEditingExpenseId(null) }}>Cancelar</button><button className="button-primary">{editingExpenseId ? 'Guardar cambios' : 'Guardar gasto'}</button></div></form></div>}
  </div>
}
