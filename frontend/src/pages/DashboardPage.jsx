import { useEffect, useRef, useState } from 'react'
import TaskItem from '../components/TaskItem'
import {
  createTaskApi,
  deleteTaskApi,
  fetchTasks,
  updateTaskApi,
} from '../services/api'

function DashboardPage() {
  const [tasks, setTasks] = useState([])
  const [newTitle, setNewTitle] = useState('')
  const [newDescription, setNewDescription] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const titleInputRef = useRef(null)

  const pendingTasks = tasks.filter((task) => task.status === 'pending')
  const completedTasks = tasks.filter((task) => task.status === 'completed')

  useEffect(() => {
    async function loadTasks() {
      try {
        setLoading(true)
        setErrorMessage('')
        const data = await fetchTasks()
        setTasks(data)
      } catch (error) {
        setErrorMessage(error.message || 'Could not load tasks.')
      } finally {
        setLoading(false)
        titleInputRef.current?.focus()
      }
    }

    loadTasks()
  }, [])

  useEffect(() => {
    document.title = `TaskFlow (${pendingTasks.length} pending)`
  }, [pendingTasks.length])

  async function handleAddTask(e) {
    e.preventDefault()
    setSuccessMessage('')

    const trimmedTitle = newTitle.trim()
    if (!trimmedTitle) {
      setErrorMessage('Please enter a task title before adding.')
      titleInputRef.current?.focus()
      return
    }

    try {
      setIsSubmitting(true)
      setErrorMessage('')
      const createdTask = await createTaskApi({
        title: trimmedTitle,
        description: newDescription.trim(),
      })
      setTasks([createdTask, ...tasks])
      setNewTitle('')
      setNewDescription('')
      setSuccessMessage('Task saved to MySQL!')
      titleInputRef.current?.focus()
    } catch (error) {
      setErrorMessage(error.message || 'Failed to add task.')
    } finally {
      setIsSubmitting(false)
    }
  }

  async function handleToggleTask(id) {
    const target = tasks.find((t) => t.id === id)
    if (!target) return

    const nextStatus = target.status === 'pending' ? 'completed' : 'pending'

    try {
      setErrorMessage('')
      const updated = await updateTaskApi(id, { status: nextStatus })
      setTasks(tasks.map((task) => (task.id === id ? updated : task)))
    } catch (error) {
      setErrorMessage(error.message || 'Failed to update task status.')
    }
  }

  async function handleEditTask(id, updatedTitle, updatedDescription) {
    try {
      setErrorMessage('')
      const updated = await updateTaskApi(id, {
        title: updatedTitle,
        description: updatedDescription,
      })
      setTasks(tasks.map((task) => (task.id === id ? updated : task)))
      setSuccessMessage('Task updated!')
    } catch (error) {
      setErrorMessage(error.message || 'Failed to update task.')
    }
  }

  async function handleDeleteTask(id) {
    try {
      setErrorMessage('')
      await deleteTaskApi(id)
      setTasks(tasks.filter((task) => task.id !== id))
      setSuccessMessage('Task deleted!')
    } catch (error) {
      setErrorMessage(error.message || 'Failed to delete task.')
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-4 sm:px-6 py-8 space-y-6">
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-sm text-slate-500">Total Tasks</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{tasks.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-sm text-slate-500">Pending</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{pendingTasks.length}</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
          <p className="text-sm text-slate-500">Completed</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{completedTasks.length}</p>
        </div>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-4 sm:p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-slate-800 mb-3">Add a New Task</h2>
        <form onSubmit={handleAddTask} className="space-y-3">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              ref={titleInputRef}
              type="text"
              placeholder="Task title (required)..."
              value={newTitle}
              onChange={(e) => {
                setNewTitle(e.target.value)
                if (errorMessage) setErrorMessage('')
              }}
              className="flex-1 px-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-blue-500 transition cursor-pointer"
            >
              {isSubmitting ? 'Saving...' : 'Add Task'}
            </button>
          </div>
          <input
            type="text"
            placeholder="Optional description..."
            value={newDescription}
            onChange={(e) => setNewDescription(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </form>

        {errorMessage && (
          <p className="mt-3 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
            {errorMessage}
          </p>
        )}
        {successMessage && (
          <p className="mt-3 text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
            {successMessage}
          </p>
        )}
      </section>

      <section className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg font-semibold text-slate-800">Tasks</h2>
        <div className="flex items-center gap-2">
          {['all', 'pending', 'completed'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg capitalize transition cursor-pointer ${
                filter === tab
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </section>

      {loading ? (
        <p className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-500">
          Loading tasks from database...
        </p>
      ) : (
        <>
          {(filter === 'all' || filter === 'pending') && (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-600">
                Pending ({pendingTasks.length})
              </h3>
              {pendingTasks.length === 0 ? (
                <p className="bg-white border border-slate-200 rounded-xl p-5 text-center text-sm text-slate-500">
                  No pending tasks!
                </p>
              ) : (
                <ul className="space-y-3">
                  {pendingTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggle={handleToggleTask}
                      onEdit={handleEditTask}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </ul>
              )}
            </section>
          )}

          {(filter === 'all' || filter === 'completed') && (
            <section className="space-y-3">
              <h3 className="text-sm font-semibold text-slate-600">
                Completed ({completedTasks.length})
              </h3>
              {completedTasks.length === 0 ? (
                <p className="bg-white border border-slate-200 rounded-xl p-5 text-center text-sm text-slate-500">
                  No completed tasks yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {completedTasks.map((task) => (
                    <TaskItem
                      key={task.id}
                      task={task}
                      onToggle={handleToggleTask}
                      onEdit={handleEditTask}
                      onDelete={handleDeleteTask}
                    />
                  ))}
                </ul>
              )}
            </section>
          )}
        </>
      )}
    </main>
  )
}

export default DashboardPage