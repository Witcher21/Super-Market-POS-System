const express = require('express')
const http = require('http')
const { Server } = require('socket.io')
const cors = require('cors')
const db = require('./db')
require('dotenv').config()

const app = express()
const server = http.createServer(app)
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
})

app.use(cors())
app.use(express.json())

// --- API ROUTES ---

// Get All Products
app.get('/api/products', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM products ORDER BY id ASC')
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

app.get('/api/sales', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM sales ORDER BY created_at DESC LIMIT 50')
    res.json(result.rows)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

// Add Product
app.post('/api/products', async (req, res) => {
  const { name, barcode, price, stock_quantity, category } = req.body

  // Basic validation
  if (!name || !barcode) {
    return res.status(400).json({ error: 'Name and Barcode are required' })
  }

  try {
    // Check for existing barcode
    const existing = await db.query('SELECT id FROM products WHERE barcode = ?', [barcode])
    if (existing.rows && existing.rows.length > 0) {
      return res.status(400).json({ error: 'Product with this barcode already exists' })
    }

    const result = await db.query(
      'INSERT INTO products (name, barcode, price, stock_quantity, category) VALUES (?, ?, ?, ?, ?)',
      [name, barcode, parseFloat(price) || 0, parseInt(stock_quantity) || 0, category],
    )

    // Fetch the inserted product
    const newProduct = await db.query('SELECT * FROM products WHERE id = ?', [result.lastID])

    io.emit('product:added', newProduct.rows[0])
    res.json(newProduct.rows[0])
  } catch (err) {
    console.error(err)
    if (err.message.includes('UNIQUE constraint failed')) {
      // Extra check for race conditions
      return res.status(400).json({ error: 'Product with this barcode already exists' })
    }
    res.status(500).json({ error: 'Server error: ' + err.message })
  }
})

// Update Product
app.put('/api/products/:id', async (req, res) => {
  const { id } = req.params
  const { name, barcode, price, stock_quantity, category } = req.body
  try {
    await db.query(
      'UPDATE products SET name = ?, barcode = ?, price = ?, stock_quantity = ?, category = ? WHERE id = ?',
      [name, barcode, price, stock_quantity, category, id],
    )

    const updatedProduct = await db.query('SELECT * FROM products WHERE id = ?', [id])

    if (updatedProduct.rows.length > 0) {
      io.emit('product:updated', updatedProduct.rows[0])
      res.json(updatedProduct.rows[0])
    } else {
      res.status(404).json({ error: 'Product not found' })
    }
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

// Delete Product
app.delete('/api/products/:id', async (req, res) => {
  const { id } = req.params
  try {
    await db.query('DELETE FROM products WHERE id = ?', [id])
    io.emit('product:deleted', id)
    res.json({ success: true, id })
  } catch (err) {
    console.error(err)
    if (err.message && err.message.includes('FOREIGN KEY constraint failed')) {
      res.status(400).json({ error: 'Cannot delete product with existing sales history.' })
    } else {
      res.status(500).json({ error: 'Server error: ' + err.message })
    }
  }
})

// Process Sale (Transaction)
app.post('/api/sales', async (req, res) => {
  const { items, payment_method } = req.body
  // items: [{ id, qty, price }]

  // Start Transaction (SQLite serializes writes, but explicit transaction ensures atomicity)
  await db.run('BEGIN TRANSACTION')

  try {
    // 1. Calculate Total
    let totalAmount = 0
    for (const item of items) {
      totalAmount += item.price * item.qty
    }

    // 2. Create Sale Record
    const saleResult = await db.query(
      'INSERT INTO sales (total_amount, payment_method) VALUES (?, ?)',
      [totalAmount, payment_method],
    )
    const saleId = saleResult.lastID

    // 3. Process Items & Update Stock
    for (const item of items) {
      // Insert Sale Item
      await db.query(
        'INSERT INTO sale_items (sale_id, product_id, quantity, unit_price, subtotal) VALUES (?, ?, ?, ?, ?)',
        [saleId, item.id, item.qty, item.price, item.price * item.qty],
      )

      // Update Stock
      await db.query('UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?', [
        item.qty,
        item.id,
      ])

      // Check Low Stock
      const stockRes = await db.query('SELECT stock_quantity, name FROM products WHERE id = ?', [
        item.id,
      ])
      const newStock = stockRes.rows[0].stock_quantity

      if (newStock < 10) {
        io.emit('alert:low_stock', { id: item.id, name: stockRes.rows[0].name, stock: newStock })
      }
    }

    await db.run('COMMIT')

    // Fetch full sale record with timestamp
    const fullSale = await db.query('SELECT * FROM sales WHERE id = ?', [saleId])
    const saleData = fullSale.rows[0]

    // Attach items for frontend display if needed, or let frontend fetch details
    // For the list view, we mostly need the total and timestamp
    saleData.items = items

    // Notify frontend
    io.emit('sale:completed', saleData)

    res.json({ success: true, saleId })
  } catch (err) {
    await db.run('ROLLBACK')
    console.error('Transaction Failed:', err)
    res.status(500).json({ error: 'Transaction failed' })
  }
})

// --- SOCKET.IO ---
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id)

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id)
  })
})

const PORT = process.env.PORT || 3000
server.listen(PORT, () => {
  console.log(`Galaxy POS Backend running on port ${PORT} (SQLite)`)
})
