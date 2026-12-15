const mysql = require('mysql2/promise')

const pool = process.env.MYSQL_PUBLIC_URL
  ? mysql.createPool({
      uri: process.env.MYSQL_PUBLIC_URL,
      ssl: { rejectUnauthorized: false },
      waitForConnections: true,
      connectionLimit: 5,
    })
  : mysql.createPool({
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT) || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      allowPublicKeyRetrieval: true,
      waitForConnections: true,
      connectionLimit: 10,
    })

module.exports = pool