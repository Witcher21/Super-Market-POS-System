<template>
  <q-page class="q-pa-md row q-col-gutter-md relative-position overflow-hidden">
    <!-- Background Effect -->
    <div class="bg-mesh"></div>

    <!-- Left: Product Grid -->
    <div class="col-12 col-md-8 column">
      <!-- Search & Filters -->
      <div class="row q-mb-md q-gutter-sm">
        <q-input
          v-model="search"
          placeholder="Scan Barcode (F2) or Search..."
          dense
          outlined
          dark
          color="cyan-4"
          class="col-grow glass-panel rounded-borders neon-focus"
          autofocus
          @keyup.enter="handleBarcode"
          ref="searchInput"
        >
          <template v-slot:prepend>
            <q-icon name="search" color="cyan-4" />
          </template>
          <template v-slot:append>
            <q-icon
              name="qr_code_scanner"
              class="cursor-pointer neon-text-blue animate__animated animate__pulse animate__infinite"
            />
          </template>
        </q-input>

        <q-select
          v-model="category"
          :options="categories"
          dense
          outlined
          dark
          color="cyan-4"
          label="Category"
          class="col-3 glass-panel rounded-borders"
        />
      </div>

      <!-- Products Grid -->
      <q-scroll-area
        class="col-grow glass-panel q-pa-sm rounded-borders"
        style="height: calc(100vh - 180px)"
      >
        <div v-if="loading" class="row justify-center q-pa-xl">
          <q-spinner-orbit color="cyan-4" size="4em" />
        </div>

        <div v-else class="row q-col-gutter-md">
          <div
            v-for="product in filteredProducts"
            :key="product.id"
            class="col-6 col-sm-4 col-md-3"
          >
            <q-card class="glass-card column full-height" @click="addToCart(product)">
              <q-img
                :src="
                  product.image ||
                  'https://placehold.co/150/0f172a/00f3ff?text=' + product.name.charAt(0)
                "
                :ratio="1"
                class="rounded-borders product-img"
              >
                <div class="absolute-top-right q-pa-xs">
                  <q-badge :color="product.stock_quantity < 10 ? 'red' : 'green'" rounded>
                    {{ product.stock_quantity }}
                  </q-badge>
                </div>
                <div
                  class="absolute-bottom text-subtitle2 text-center bg-transparent backdrop-blur-md"
                >
                  {{ product.name }}
                </div>
              </q-img>

              <q-card-section class="q-pt-sm q-px-sm q-pb-sm text-center">
                <div class="text-h6 text-weight-bold neon-text-blue">
                  ${{ product.price.toFixed(2) }}
                </div>
                <div class="text-caption text-grey-5">{{ product.barcode }}</div>
              </q-card-section>
            </q-card>
          </div>
        </div>
      </q-scroll-area>
    </div>

    <!-- Right: Cart & Checkout -->
    <div class="col-12 col-md-4 column">
      <div class="glass-panel full-height column rounded-borders q-pa-md relative-position">
        <div class="text-h6 q-mb-md flex justify-between items-center">
          <span class="neon-text-blue">Order #{{ Math.floor(Math.random() * 10000) }}</span>
          <q-btn flat round icon="delete_sweep" color="red-4" @click="confirmClearCart" />
        </div>

        <!-- Cart Items -->
        <q-scroll-area class="col-grow q-pr-sm">
          <transition-group
            appear
            enter-active-class="animated fadeInRight"
            leave-active-class="animated fadeOutRight"
          >
            <q-item
              v-for="item in cart"
              :key="item.id"
              class="q-py-md glass-panel q-mb-sm rounded-borders"
            >
              <q-item-section avatar>
                <q-avatar rounded color="blue-grey-10" text-color="cyan-4" font-size="14px">
                  {{ item.name.substring(0, 2).toUpperCase() }}
                </q-avatar>
              </q-item-section>

              <q-item-section>
                <q-item-label class="text-weight-bold">{{ item.name }}</q-item-label>
                <q-item-label caption class="text-grey-4">
                  ${{ item.price.toFixed(2) }} x {{ item.qty }}
                </q-item-label>
              </q-item-section>

              <q-item-section side>
                <div class="row items-center q-gutter-sm bg-dark rounded-borders q-pa-xs">
                  <q-btn
                    round
                    flat
                    dense
                    size="sm"
                    icon="remove"
                    color="red-4"
                    @click="updateQty(item, -1)"
                  />
                  <span class="text-subtitle1 text-white q-px-sm">{{ item.qty }}</span>
                  <q-btn
                    round
                    flat
                    dense
                    size="sm"
                    icon="add"
                    color="green-4"
                    @click="updateQty(item, 1)"
                  />
                </div>
              </q-item-section>

              <q-item-section side top>
                <div class="text-subtitle1 text-weight-bold neon-text-blue">
                  ${{ (item.price * item.qty).toFixed(2) }}
                </div>
              </q-item-section>
            </q-item>
          </transition-group>
        </q-scroll-area>

        <q-separator dark class="q-my-md bg-grey-8" />

        <!-- Totals -->
        <div class="q-gutter-y-sm">
          <div class="row justify-between text-grey-4 text-subtitle2">
            <span>Subtotal</span>
            <span>${{ subtotal.toFixed(2) }}</span>
          </div>
          <div class="row justify-between text-grey-4 text-subtitle2">
            <span>Tax (10%)</span>
            <span>${{ tax.toFixed(2) }}</span>
          </div>

          <div class="glass-panel q-pa-md q-mt-md rounded-borders neon-border-blue">
            <div class="row justify-between items-end">
              <span class="text-h6 text-grey-4">TOTAL</span>
              <span class="text-h3 text-weight-bold neon-text-green">${{ total.toFixed(2) }}</span>
            </div>
          </div>
        </div>

        <!-- Checkout Button -->
        <q-btn
          size="lg"
          class="full-width q-mt-lg neon-button success"
          @click="processCheckout"
          :loading="isProcessing"
          :disable="cart.length === 0"
        >
          <div class="row items-center no-wrap">
            <q-icon left name="print" />
            <span class="text-weight-bold">CHECKOUT (F12)</span>
          </div>
          <template v-slot:loading>
            <q-spinner-hourglass class="on-left" />
            Processing...
          </template>
        </q-btn>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useQuasar } from 'quasar'
import { usePosStore } from 'stores/pos-store'
import { storeToRefs } from 'pinia'
import { useMagicKeys, whenever } from '@vueuse/core'

const $q = useQuasar()
const store = usePosStore()
const { products, cart, subtotal, tax, total, isProcessing } = storeToRefs(store)

const search = ref('')
const category = ref('All')
const categories = ['All', 'Beverages', 'Snacks', 'Produce', 'Household', 'Frozen']
const loading = ref(true)
const searchInput = ref(null)

// Sound Effects
const beepSound = new Audio('https://cdn.freesound.org/previews/341/341695_5858296-lq.mp3')
const successSound = new Audio('https://cdn.freesound.org/previews/171/171671_2437358-lq.mp3')

onMounted(async () => {
  await store.init()
  loading.value = false
})

// Keyboard Shortcuts
const { F2, F12 } = useMagicKeys()

whenever(F2, () => {
  searchInput.value?.focus()
})

whenever(F12, () => {
  if (cart.value.length > 0) processCheckout()
})

const filteredProducts = computed(() => {
  let res = products.value
  if (category.value !== 'All') {
    res = res.filter((p) => p.category === category.value)
  }
  if (search.value) {
    const term = search.value.toLowerCase()
    res = res.filter((p) => p.name.toLowerCase().includes(term) || p.barcode.includes(term))
  }
  return res
})

const playBeep = () => {
  beepSound.currentTime = 0
  beepSound.play().catch(() => {})
}

// Handle Barcode Scanner Input (Enter key usually sent by scanners)
const handleBarcode = () => {
  if (!search.value) return

  const product = products.value.find((p) => p.barcode === search.value)
  if (product) {
    addToCart(product)
    search.value = '' // Clear input for next scan
    $q.notify({
      message: `Scanned: ${product.name}`,
      color: 'green-5',
      position: 'top',
      timeout: 1000,
      icon: 'qr_code_scanner',
    })
  } else {
    $q.notify({
      message: 'Product not found!',
      color: 'red-5',
      position: 'top',
      icon: 'error',
    })
  }
}

const addToCart = (product) => {
  if (product.stock_quantity <= 0) {
    $q.notify({ type: 'negative', message: 'Out of Stock!', position: 'top' })
    return
  }
  store.addToCart(product)
  playBeep()
}

const updateQty = (item, change) => {
  store.updateQty(item, change)
}

const confirmClearCart = () => {
  $q.dialog({
    title: 'Confirm',
    message: 'Clear entire order?',
    cancel: true,
    persistent: true,
    dark: true,
    color: 'cyan-4',
  }).onOk(() => {
    store.clearCart()
  })
}

const processCheckout = async () => {
  successSound.play().catch(() => {})
  const success = await store.checkout()

  if (success) {
    $q.dialog({
      title: 'Success',
      message: 'Transaction completed successfully.',
      dark: true,
      color: 'green-4',
    })
  } else {
    $q.notify({
      type: 'negative',
      message: 'Transaction Failed.',
      position: 'top',
    })
  }
}
</script>

<style scoped>
.neon-focus:focus-within {
  box-shadow: 0 0 15px rgba(0, 243, 255, 0.4);
  border-color: var(--neon-cyan);
}
</style>
