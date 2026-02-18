import { defineStore } from 'pinia'
import axios from 'axios'
import { io } from 'socket.io-client'

const api = axios.create({ baseURL: 'http://localhost:3000/api' })
const socket = io('http://localhost:3000')

export const usePosStore = defineStore('pos', {
  state: () => ({
    products: [],
    cart: [],
    sales: [],
    isProcessing: false,
    lowStockAlerts: [],
  }),

  getters: {
    subtotal: (state) => state.cart.reduce((acc, item) => acc + item.price * item.qty, 0),
    tax: (state) => state.subtotal * 0.1,
    total: (state) => state.subtotal * 1.1,
    cartCount: (state) => state.cart.reduce((acc, item) => acc + item.qty, 0),
  },

  actions: {
    async init() {
      await this.fetchProducts()
      await this.fetchSales()

      // Socket Listeners
      socket.on('product:added', (product) => {
        this.products.push(product)
      })

      socket.on('sale:completed', (saleData) => {
        this.sales.unshift(saleData)
        this.fetchProducts() // Refresh stock
      })

      socket.on('alert:low_stock', (alert) => {
        this.lowStockAlerts.push(alert)
      })

      socket.on('product:updated', (updatedProduct) => {
        const index = this.products.findIndex((p) => p.id === updatedProduct.id)
        if (index !== -1) {
          this.products[index] = updatedProduct
        }
      })

      socket.on('product:deleted', (id) => {
        this.products = this.products.filter((p) => p.id != id)
      })
    },

    async fetchProducts() {
      try {
        const res = await api.get('/products')
        this.products = res.data
      } catch (err) {
        console.error('Failed to fetch products', err)
      }
    },

    addToCart(product) {
      const existing = this.cart.find((i) => i.id === product.id)
      if (existing) {
        if (existing.qty < product.stock_quantity) {
          existing.qty++
        }
      } else {
        if (product.stock_quantity > 0) {
          this.cart.push({ ...product, qty: 1 })
        }
      }
    },

    removeFromCart(id) {
      this.cart = this.cart.filter((i) => i.id !== id)
    },

    updateQty(item, change) {
      const product = this.products.find((p) => p.id === item.id)
      const newQty = item.qty + change

      if (newQty > 0 && newQty <= product.stock_quantity) {
        item.qty = newQty
      } else if (newQty <= 0) {
        this.removeFromCart(item.id)
      }
    },

    clearCart() {
      this.cart = []
    },

    async addProduct(productData) {
      try {
        const res = await api.post('/products', productData)
        return { success: true, data: res.data }
      } catch (err) {
        console.error('Failed to add product', err)
        return { success: false, error: err.response?.data?.error || 'Failed to add product' }
      }
    },

    async updateProduct(id, productData) {
      try {
        const res = await api.put(`/products/${id}`, productData)
        return { success: true, data: res.data }
      } catch (err) {
        console.error('Failed to update product', err)
        return { success: false, error: err.response?.data?.error || 'Failed to update product' }
      }
    },

    async deleteProduct(id) {
      try {
        await api.delete(`/products/${id}`)
        return { success: true }
      } catch (err) {
        console.error('Failed to delete product', err)
        return { success: false, error: err.response?.data?.error || 'Failed to delete product' }
      }
    },

    async fetchSales() {
      try {
        const res = await api.get('/sales')
        this.sales = res.data
      } catch (err) {
        console.error('Failed to fetch sales', err)
      }
    },

    async checkout() {
      if (this.cart.length === 0) return

      this.isProcessing = true
      try {
        await api.post('/sales', {
          items: this.cart.map((i) => ({ id: i.id, qty: i.qty, price: i.price })),
          payment_method: 'CASH', // Default for now
        })

        this.cart = []
        return true
      } catch (err) {
        console.error('Checkout failed', err)
        return false
      } finally {
        this.isProcessing = false
      }
    },
  },
})
