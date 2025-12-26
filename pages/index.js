import { useEffect, useState } from 'react'
import { useRouter } from 'next/router'
import { supabase } from '../utils/supabaseClient'
import { FaTrash, FaEdit, FaSave, FaMoon, FaSun } from 'react-icons/fa'

export default function Home() {
  const [todos, setTodos] = useState([])
  const [task, setTask] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [priority, setPriority] = useState('Medium')

  const [user, setUser] = useState(null)
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')
  const [darkMode, setDarkMode] = useState(false)

  const router = useRouter()

  useEffect(() => {
    checkUser()
  }, [])

  useEffect(() => {
    document.body.classList.toggle('dark', darkMode)
  }, [darkMode])

  async function checkUser() {
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) {
      router.push('/login')
    } else {
      setUser(user)
      fetchTodos(user.id)
    }
  }

  async function fetchTodos(userId) {
    const { data } = await supabase
      .from('todos')
      .select('*')
      .eq('user_id', userId)
      .order('inserted_at', { ascending: false })

    setTodos(data)
  }

  async function addTodo() {
    if (!task.trim()) return

    await supabase.from('todos').insert({
      task,
      user_id: user.id,
      due_date: dueDate || null,
      priority,
      completed: false,
    })

    setTask('')
    setDueDate('')
    setPriority('Medium')
    fetchTodos(user.id)
  }

  async function deleteTodo(id) {
    await supabase.from('todos').delete().eq('id', id)
    fetchTodos(user.id)
  }

  async function updateTodo(id) {
    if (!editingText.trim()) return

    await supabase
      .from('todos')
      .update({ task: editingText })
      .eq('id', id)

    setEditingId(null)
    setEditingText('')
    fetchTodos(user.id)
  }

  async function toggleComplete(id, completed) {
    await supabase
      .from('todos')
      .update({ completed: !completed })
      .eq('id', id)

    setEditingId(null)
    fetchTodos(user.id)
  }

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="container">
      <div className="top-bar">
        <h1>Todo App</h1>
      </div>

      <button className="logout" onClick={logout}>Logout</button>

      {/* ADD TODO */}
      <input
        placeholder="New task"
        value={task}
        onChange={(e) => setTask(e.target.value)}
      />

      <input
        type="date"
        value={dueDate}
        onChange={(e) => setDueDate(e.target.value)}
      />

      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
      >
        <option>Low</option>
        <option>Medium</option>
        <option>High</option>
      </select>

      <button className="primary" onClick={addTodo}>
        Add Task
      </button>

      {/* TODO LIST */}
      <ul>
        {todos.map((todo) => (
          <li
            key={todo.id}
            style={{
              opacity: todo.completed ? 0.5 : 1,
              textDecoration: todo.completed ? 'line-through' : 'none',
            }}
          >
            <div className="todo-checkbox">
              <input
                type="checkbox"
                checked={todo.completed}
                onChange={() =>
                  toggleComplete(todo.id, todo.completed)
                }
              />
            </div>

            {editingId === todo.id && !todo.completed ? (
              <>
                <input
                  value={editingText}
                  onChange={(e) =>
                    setEditingText(e.target.value)
                  }
                />
                <button onClick={() => updateTodo(todo.id)}>
                  <FaSave />
                </button>
              </>
            ) : (
              <>
                <span className="todo-text">
                  {todo.task}
                  <br />
                  <small>
                    Due: {todo.due_date || 'No deadline'} | Priority: {todo.priority}
                  </small>
                </span>

                <div className="todo-actions">
                  <button
                    disabled={todo.completed}
                    onClick={() => {
                      if (todo.completed) return
                      setEditingId(todo.id)
                      setEditingText(todo.task)
                    }}
                  >
                    <FaEdit />
                  </button>

                  <button
                    disabled={todo.completed}
                    onClick={() => {
                      if (todo.completed) return
                      deleteTodo(todo.id)
                    }}
                  >
                    <FaTrash />
                  </button>
                </div>
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
