<template>
  <q-page class="q-pa-md">
    <div class="column full-height q-gutter-md">
      <div class="text-h5 neon-text-blue q-pl-sm row items-center justify-between">
        <span>Sales History</span>
        <q-btn
          icon="refresh"
          flat
          dense
          round
          color="cyan-4"
          @click="fetchSales"
          :loading="loading"
        />
      </div>

      <!-- Sales List -->
      <div class="col-grow glass-panel rounded-borders q-pa-none">
        <q-scroll-area class="full-height">
          <q-list separator dark>
            <transition-group appear enter-active-class="animated fadeInDown">
              <div v-if="sales.length === 0" class="text-center q-pa-xl text-grey-5">
                No sales recorded yet.
              </div>

              <q-item v-for="sale in sales" :key="sale.id" clickable v-ripple class="q-py-md">
                <q-item-section avatar>
                  <q-avatar color="cyan-9" text-color="white" icon="receipt_long" />
                </q-item-section>

                <q-item-section>
                  <q-item-label class="text-weight-bold">Transaction #{{ sale.id }}</q-item-label>
                  <q-item-label caption class="text-grey-4">
                    {{ new Date(sale.created_at).toLocaleDateString() }} •
                    {{ new Date(sale.created_at).toLocaleTimeString() }}
                  </q-item-label>
                </q-item-section>

                <q-item-section>
                  <q-item-label caption class="text-uppercase">{{
                    sale.payment_method || 'CASH'
                  }}</q-item-label>
                </q-item-section>

                <q-item-section side>
                  <div class="text-h6 text-green-4">
                    ${{ Number(sale.total_amount).toFixed(2) }}
                  </div>
                </q-item-section>

                <q-item-section side>
                  <q-btn flat round icon="print" color="grey-5" />
                </q-item-section>
              </q-item>
            </transition-group>
          </q-list>
        </q-scroll-area>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { usePosStore } from 'stores/pos-store'
import { storeToRefs } from 'pinia'

const store = usePosStore()
const { sales } = storeToRefs(store)
const loading = ref(false)

const fetchSales = async () => {
  loading.value = true
  await store.fetchSales()
  loading.value = false
}

onMounted(() => {
  fetchSales()
})
</script>
