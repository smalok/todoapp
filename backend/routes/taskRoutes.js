const express = require('express')
const {
  getAllTasks,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController')
const protect = require('../middleware/authMiddleware')

const router = express.Router()

router.use(protect)

router.get('/', getAllTasks)
router.post('/', createTask)
router.patch('/:id', updateTask)
router.delete('/:id', deleteTask)

module.exports = router