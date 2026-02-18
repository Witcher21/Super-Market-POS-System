const sqlite3 = require('sqlite3').verbose()
const path = require('path')

const dbPath = path.resolve(__dirname, 'database.sqlite')

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Could not connect to database', err)
  } else {
    console.log('Connected to SQLite database')
    db.run('PRAGMA foreign_keys = ON') // Enable foreign key constraints
  }
})

function query(sql, params = []) {
  return new Promise((resolve, reject) => {
    const command = sql.trim().toUpperCase().split(' ')[0]

    // If SELECT, use db.all()
    if (command === 'SELECT') {
      db.all(sql, params, (err, rows) => {
        if (err) {
          console.error('DB Error:', err)
          reject(err)
        } else resolve({ rows })
      })
    } else {
      // Otherwise use db.run()
      // console.log('Executing:', sql, params)
      db.run(sql, params, function (err) {
        if (err) {
          console.error('DB Error:', err)
          reject(err)
        } else resolve({ lastID: this.lastID, changes: this.changes })
      })
    }
  })
}

// Helper to run raw SQL (for setup)
function run(sql) {
  return new Promise((resolve, reject) => {
    db.exec(sql, (err) => {
      if (err) reject(err)
      else resolve()
    })
  })
}

module.exports = { query, run }
