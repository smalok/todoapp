const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../config/db')

function generateToken(user) {
  return jwt.sign(
    { id: user.id, name: user.name, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  )
}

async function register(req, res) {
  try {
    const { name, email, password } = req.body

    if (!name || !name.trim() || !email || !email.trim() || !password) {
      return res
        .status(400)
        .json({ message: 'Name, email, and password are required.' })
    }

    if (password.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters.' })
    }

    const cleanName = name.trim()
    const cleanEmail = email.trim().toLowerCase()

    const [existing] = await pool.execute(
      'SELECT id FROM users WHERE email = ?',
      [cleanEmail]
    )
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Email is already registered.' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const [result] = await pool.execute(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [cleanName, cleanEmail, hashedPassword]
    )

    const user = { id: result.insertId, name: cleanName, email: cleanEmail }
    const token = generateToken(user)

    res.status(201).json({ token, user })
  } catch (error) {
    console.error('register error:', error)
    res.status(500).json({ message: 'Failed to register user.' })
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body

    if (!email || !email.trim() || !password) {
      return res
        .status(400)
        .json({ message: 'Email and password are required.' })
    }

    const cleanEmail = email.trim().toLowerCase()

    const [rows] = await pool.execute(
      'SELECT id, name, email, password FROM users WHERE email = ?',
      [cleanEmail]
    )

    if (rows.length === 0) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const dbUser = rows[0]
    const isMatch = await bcrypt.compare(password, dbUser.password)

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password.' })
    }

    const user = { id: dbUser.id, name: dbUser.name, email: dbUser.email }
    const token = generateToken(user)

    res.status(200).json({ token, user })
  } catch (error) {
    console.error('login error:', error)
    res.status(500).json({ message: 'Failed to log in.' })
  }
}

async function getMe(req, res) {
  res.status(200).json({ user: req.user })
}

module.exports = { register, login, getMe }