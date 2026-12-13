require('dotenv').config()
const express = require('express')
const cors = require('cors')
const requestLogger = require('./middleware/requestLogger')
const authRoutes = require('./routes/authRoutes')
const taskRoutes = require('./routes/taskRoutes')

const app = express()
const PORT = process.env.PORT || 5000

app.use(cors())
app.use(express.json())
app.use(requestLogger)

app.get('/', (req, res) => {
  res.json({ message: 'TaskFlow API is running!' })
})

app.get('/api/health', (req, res) => {
  res.status(200).json({ status: 'ok', message: 'Backend and Express are healthy' })
})

app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)

app.listen(PORT, (error) => {
  if (error) {
    console.error('Failed to start server:', error)
    process.exit(1)
  }
  console.log(`Server running on http://localhost:${PORT}`)
})