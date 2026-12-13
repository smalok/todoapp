import { useState } from 'react'

function TaskItem({ task, onToggle, onEdit, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)
  const [editDescription, setEditDescription] = useState(task.description || '')
  const [editError, setEditError] = useState('')

  const isCompleted = task.status === 'completed'

  function handleSave(e) {
    e.preventDefault()
    const trimmedTitle = editTitle.trim()
    if (!trimmedTitle) {
      setEditError('Task title cannot be empty.')
      return
    }
    onEdit(task.id, trimmedTitle, editDescription.trim())
    setEditError('')
    setIsEditing(false)
  }

  function handleCancel() {
    setEditTitle(task.title)
    setEditDescription(task.description || '')
    setEditError('')
    setIsEditing(false)
  }

  if (isEditing) {
    return (
      <li className="bg-white border border-blue-200 rounded-xl p-4 shadow-sm">
        <form onSubmit={handleSave} className="space-y-3">
          <input
            type="text"
            value={editTitle}
            onChange={(e) => setEditTitle(e.target.value)}
            placeholder="Task title"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="text"
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            placeholder="Optional description"
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {editError && <p className="text-xs text-red-600">{editError}</p>}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              className="px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 transition cursor-pointer"
            >
              Save
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="px-3 py-1.5 bg-slate-100 text-slate-700 text-sm font-medium rounded-lg hover:bg-slate-200 transition cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      </li>
    )
  }

  return (
    <li className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:border-slate-300 transition">
      <div className="flex items-start gap-3">
        <input
          type="checkbox"
          checked={isCompleted}
          onChange={() => onToggle(task.id)}
          aria-label={`Mark "${task.title}" as ${isCompleted ? 'pending' : 'completed'}`}
          className="mt-1 h-4 w-4 accent-blue-600 cursor-pointer"
        />
        <div>
          <p
            className={`font-medium ${
              isCompleted ? 'line-through text-slate-400' : 'text-slate-800'
            }`}
          >
            {task.title}
          </p>
          {task.description && (
            <p className="text-sm text-slate-500 mt-0.5">{task.description}</p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-center">
        <span
          className={`text-xs font-medium px-2.5 py-1 rounded-full ${
            isCompleted
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-700'
          }`}
        >
          {isCompleted ? 'Completed' : 'Pending'}
        </span>
        <button
          type="button"
          onClick={() => {
            setEditTitle(task.title)
            setEditDescription(task.description || '')
            setIsEditing(true)
          }}
          className="px-3 py-1 text-xs font-medium text-slate-700 bg-slate-100 rounded-lg hover:bg-slate-200 transition cursor-pointer"
        >
          Edit
        </button>
        <button
          type="button"
          onClick={() => onDelete(task.id)}
          className="px-3 py-1 text-xs font-medium text-red-700 bg-red-50 rounded-lg hover:bg-red-100 transition cursor-pointer"
        >
          Delete
        </button>
      </div>
    </li>
  )
}

export default TaskItem