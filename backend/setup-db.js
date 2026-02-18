const fs = require('fs')
const path = require('path')
const sqlite3 = require('sqlite3').verbose()

// Use direct DB connection to bypass wrapper limitations for bulk EXEC
const dbPath = path.resolve(__dirname, 'database.sqlite')
const db = new sqlite3.Database(dbPath)

async function setupDatabase() {
  console.log('Initializing SQLite Database...')

  const schemaPath = path.join(__dirname, 'schema.sql')
  const schemaSql = fs.readFileSync(schemaPath, 'utf8')

  db.exec(schemaSql, (err) => {
    if (err) {
      console.error('Error executing schema:', err)
      return
    }
    console.log('Schema imported successfully.')

    // Seed Data
    const products = [
      ['Neon Soda', '101010', 2.5, 45, 'Beverages'],
      ['Cyber Chips', '202020', 1.99, 120, 'Snacks'],
      ['Quantum Water', '303030', 1.25, 200, 'Beverages'],
      ['Holo-Tech Bar', '404040', 3.5, 80, 'Snacks'],
      ['Galaxy Juice', '505050', 4.0, 30, 'Beverages'],
      ['Astro Apple', '606060', 0.99, 150, 'Produce'],
    ]

    const stmt = db.prepare(
      'INSERT OR IGNORE INTO products (name, barcode, price, stock_quantity, category) VALUES (?, ?, ?, ?, ?)',
    )

    products.forEach((p) => {
      stmt.run(p, (err) => {
        if (err) console.error('Error inserting product:', err)
      })
    })

    stmt.finalize(() => {
      console.log('Seed data inserted.')
      db.close()
    })
  })
}

setupDatabase()
