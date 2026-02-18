<template>
  <q-page class="q-pa-md">
    <div class="column full-height q-gutter-md">
      <!-- Actions Bar -->
      <div class="row justify-between items-center glass-panel q-pa-md rounded-borders">
        <div class="text-h5 neon-text-blue">Inventory Management</div>
        <div class="row q-gutter-sm">
          <q-btn
            icon="add"
            label="Add Product"
            color="cyan-4"
            text-color="black"
            no-caps
            class="text-weight-bold"
            @click="openAddDialog"
          />
          <q-btn icon="file_download" label="Export" flat color="white" no-caps />
        </div>
      </div>

      <!-- Filters -->
      <div class="row q-gutter-md">
        <q-input
          dense
          outlined
          dark
          v-model="search"
          placeholder="Search Inventory..."
          class="col-grow glass-panel rounded-borders"
        >
          <template v-slot:prepend><q-icon name="search" /></template>
        </q-input>
        <q-select
          dense
          outlined
          dark
          v-model="filter"
          :options="['All', 'Low Stock', 'Out of Stock']"
          class="col-2 glass-panel rounded-borders"
        />
      </div>

      <!-- Inventory Table -->
      <div class="col-grow glass-panel rounded-borders q-pa-sm">
        <q-table
          :rows="filteredProducts"
          :columns="columns"
          row-key="id"
          dark
          color="cyan-4"
          card-class="bg-transparent"
          flat
          :pagination="{ rowsPerPage: 10 }"
        >
          <template v-slot:body-cell-price="props">
            <q-td :props="props" class="text-cyan-4 font-weight-bold">
              ${{ props.value.toFixed(2) }}
            </q-td>
          </template>

          <template v-slot:body-cell-stock="props">
            <q-td :props="props">
              <q-badge :color="getStockColor(props.value)" class="q-px-sm q-py-xs text-weight-bold">
                {{ props.value }}
              </q-badge>
            </q-td>
          </template>

          <template v-slot:body-cell-actions="props">
            <q-td :props="props" class="text-right">
              <div class="row justify-end q-gutter-sm">
                <q-btn
                  flat
                  round
                  icon="edit"
                  color="cyan-4"
                  size="sm"
                  @click.stop="openEditDialog(props.row)"
                />
                <q-btn
                  flat
                  round
                  icon="delete"
                  color="red-4"
                  size="sm"
                  @click.stop="confirmDelete(props.row)"
                />
              </div>
            </q-td>
          </template>
        </q-table>
      </div>
    </div>

    <!-- Add/Edit Product Dialog -->
    <q-dialog v-model="showDialog" persistent>
      <q-card
        class="glass-panel text-white"
        style="
          min-width: 400px;
          backdrop-filter: blur(20px) !important;
          background: rgba(5, 5, 16, 0.9);
        "
      >
        <q-card-section>
          <div class="text-h6 neon-text-blue">
            {{ isEditing ? 'Edit Product' : 'Add New Product' }}
          </div>
        </q-card-section>

        <q-card-section class="q-pt-none q-gutter-md">
          <q-input
            dense
            outlined
            dark
            v-model="newProduct.name"
            label="Product Name"
            color="cyan-4"
            autofocus
          />
          <q-input
            dense
            outlined
            dark
            v-model="newProduct.barcode"
            label="Barcode"
            color="cyan-4"
          />
          <q-select
            dense
            outlined
            dark
            v-model="newProduct.category"
            :options="categories"
            label="Category"
            color="cyan-4"
          />
          <div class="row q-gutter-md">
            <q-input
              dense
              outlined
              dark
              type="number"
              v-model.number="newProduct.price"
              label="Price"
              color="cyan-4"
              class="col"
              step="0.01"
            />
            <q-input
              dense
              outlined
              dark
              type="number"
              v-model.number="newProduct.stock_quantity"
              label="Stock"
              color="cyan-4"
              class="col"
            />
          </div>
        </q-card-section>

        <q-card-actions align="right" class="text-primary">
          <q-btn flat label="Cancel" v-close-popup color="grey-5" />
          <q-btn
            :label="isEditing ? 'Update Product' : 'Add Product'"
            color="cyan-4"
            text-color="black"
            @click="submitProduct"
            :loading="submitting"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-page>
</template>

<script setup>
import { ref, onMounted, computed, reactive } from 'vue'
import { usePosStore } from 'stores/pos-store'
import { storeToRefs } from 'pinia'
import { useQuasar } from 'quasar'

const $q = useQuasar()
const store = usePosStore()
const { products } = storeToRefs(store)

const search = ref('')
const filter = ref('All')
const showDialog = ref(false)
const submitting = ref(false)
const isEditing = ref(false)
const editingId = ref(null)

const categories = ['Beverages', 'Snacks', 'Produce', 'Household', 'Frozen']

const newProduct = reactive({
  name: '',
  barcode: '',
  category: 'Beverages',
  price: 0,
  stock_quantity: 0,
})

const columns = [
  { name: 'id', align: 'left', label: 'ID', field: 'id', sortable: true },
  { name: 'name', align: 'left', label: 'Product Name', field: 'name', sortable: true },
  { name: 'category', align: 'left', label: 'Category', field: 'category', sortable: true },
  { name: 'price', align: 'right', label: 'Price ($)', field: 'price', sortable: true },
  { name: 'stock', align: 'center', label: 'Stock Level', field: 'stock_quantity', sortable: true },
  { name: 'actions', align: 'right', label: 'Actions', field: 'actions' },
]

onMounted(() => {
  store.init()
})

const filteredProducts = computed(() => {
  let res = products.value

  if (filter.value === 'Low Stock') {
    res = res.filter((p) => p.stock_quantity < 20)
  } else if (filter.value === 'Out of Stock') {
    res = res.filter((p) => p.stock_quantity <= 0)
  }

  if (search.value) {
    const term = search.value.toLowerCase()
    res = res.filter(
      (p) => p.name.toLowerCase().includes(term) || p.category.toLowerCase().includes(term),
    )
  }

  return res
})

const getStockColor = (stock) => {
  if (stock === 0) return 'red'
  if (stock < 20) return 'orange'
  return 'green-5'
}

const openAddDialog = () => {
  isEditing.value = false
  editingId.value = null
  Object.assign(newProduct, {
    name: '',
    barcode: '',
    category: 'Beverages',
    price: 0,
    stock_quantity: 0,
  })
  showDialog.value = true
}

const openEditDialog = (product) => {
  isEditing.value = true
  editingId.value = product.id
  Object.assign(newProduct, {
    name: product.name,
    barcode: product.barcode,
    category: product.category,
    price: product.price,
    stock_quantity: product.stock_quantity,
  })
  showDialog.value = true
}

const confirmDelete = async (product) => {
  if (confirm(`Are you sure you want to delete "${product.name}"?`)) {
    const result = await store.deleteProduct(product.id)
    if (result.success) {
      $q.notify({ type: 'positive', message: 'Product Deleted' })
      store.fetchProducts()
    } else {
      $q.dialog({
        title: 'Delete Failed',
        message: result.error || 'Could not delete product.',
        color: 'red-4',
        dark: true,
        persistent: true,
      })
    }
  }
}

const submitProduct = async () => {
  if (!newProduct.name || !newProduct.barcode || !newProduct.price) {
    $q.notify({ type: 'warning', message: 'Please fill all fields' })
    return
  }

  submitting.value = true

  let result
  if (isEditing.value) {
    result = await store.updateProduct(editingId.value, { ...newProduct })
  } else {
    result = await store.addProduct({ ...newProduct })
  }

  submitting.value = false

  if (result.success) {
    $q.notify({ type: 'positive', message: isEditing.value ? 'Product Updated' : 'Product Added' })
    showDialog.value = false
    store.fetchProducts()
  } else {
    $q.notify({ type: 'negative', message: result.error || 'Operation Failed' })
  }
}
</script>
