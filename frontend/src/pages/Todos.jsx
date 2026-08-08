import { useEffect, useState } from 'react'
import Navbar from '../components/Navbar'
import TodoForm from '../components/TodoForm'
import TodoItem from '../components/TodoItem'
import { getTodos, createTodo } from '../api/client'

export default function Todos() {
  const [todos, setTodos] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function loadTodos() {
    setError('')
    try {
      const data = await getTodos()
      setTodos(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTodos()
  }, [])

  async function handleCreate(payload) {
    setSubmitting(true)
    setError('')
    try {
      const created = await createTodo(payload)
      setTodos((prev) => [...prev, created])
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="app-shell">
      <Navbar />

      <main className="dashboard">
        <div className="dashboard-header page-heading-row">
          <div>
            <p className="eyebrow">Your workspace</p>
            <h1>My Todos</h1>
            <p>Add tasks and see the todos returned by your FastAPI backend.</p>
          </div>

          <button className="btn-primary header-action" onClick={loadTodos} type="button">
            Refresh
          </button>
        </div>

        {error && <div className="banner banner-error">{error}</div>}

        <TodoForm onCreate={handleCreate} submitting={submitting} />

        {loading ? (
          <div className="loading-state">Loading todos…</div>
        ) : todos.length === 0 ? (
          <div className="empty-state">
            No todos yet — add your first one above.
          </div>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <TodoItem key={todo.id} todo={todo} />
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
