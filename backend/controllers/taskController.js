const pool = require('../config/db')

async function getAllTasks(req, res) {
  try {
    const sql =
      'SELECT * FROM tasks WHERE user_id = ? ORDER BY created_at DESC, id DESC'
    const [rows] = await pool.execute(sql, [req.user.id])
    res.status(200).json(rows)
  } catch (error) {
    console.error('getAllTasks error:', error)
    res.status(500).json({ message: 'Failed to load tasks from database.' })
  }
}

async function createTask(req, res) {
  try {
    const { title, description } = req.body

    if (!title || !title.trim()) {
      return res.status(400).json({ message: 'Task title is required.' })
    }

    const cleanTitle = title.trim()
    const cleanDescription = description ? description.trim() : ''

    const insertSql =
      'INSERT INTO tasks (user_id, title, description) VALUES (?, ?, ?)'
    const [result] = await pool.execute(insertSql, [
      req.user.id,
      cleanTitle,
      cleanDescription,
    ])

    const [rows] = await pool.execute('SELECT * FROM tasks WHERE id = ?', [
      result.insertId,
    ])

    res.status(201).json(rows[0])
  } catch (error) {
    console.error('createTask error:', error)
    res.status(500).json({ message: 'Failed to create task in database.' })
  }
}

async function updateTask(req, res) {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid task id.' })
    }

    const [existing] = await pool.execute(
      'SELECT * FROM tasks WHERE id = ? AND user_id = ?',
      [id, req.user.id]
    )

    if (existing.length === 0) {
      return res.status(404).json({ message: 'Task not found.' })
    }

    const current = existing[0]
    const { title, description, status } = req.body

    const nextTitle = title !== undefined ? title.trim() : current.title
    const nextDescription =
      description !== undefined ? description.trim() : current.description
    const nextStatus = status !== undefined ? status : current.status

    if (!nextTitle) {
      return res.status(400).json({ message: 'Task title cannot be empty.' })
    }

    if (nextStatus !== 'pending' && nextStatus !== 'completed') {
      return res
        .status(400)
        .json({ message: 'Status must be pending or completed.' })
    }

    const updateSql =
      'UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ? AND user_id = ?'
    await pool.execute(updateSql, [
      nextTitle,
      nextDescription,
      nextStatus,
      id,
      req.user.id,
    ])

    const [updatedRows] = await pool.execute(
      'SELECT * FROM tasks WHERE id = ?',
      [id]
    )
    res.status(200).json(updatedRows[0])
  } catch (error) {
    console.error('updateTask error:', error)
    res.status(500).json({ message: 'Failed to update task in database.' })
  }
}

async function deleteTask(req, res) {
  try {
    const id = Number(req.params.id)
    if (!Number.isInteger(id) || id <= 0) {
      return res.status(400).json({ message: 'Invalid task id.' })
    }

    const deleteSql = 'DELETE FROM tasks WHERE id = ? AND user_id = ?'
    const [result] = await pool.execute(deleteSql, [id, req.user.id])

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Task not found.' })
    }

    res.status(200).json({ message: 'Task deleted successfully.' })
  } catch (error) {
    console.error('deleteTask error:', error)
    res.status(500).json({ message: 'Failed to delete task from database.' })
  }
}

module.exports = {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
}