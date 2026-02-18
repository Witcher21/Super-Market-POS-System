<template>
  <q-layout view="lHh LpR lFf" class="bg-transparent text-white">
    <!-- Glass Header -->
    <q-header class="glass-panel q-py-sm q-px-md text-white transparent" height-hint="64">
      <q-toolbar>
        <q-btn
          flat
          dense
          round
          icon="menu"
          aria-label="Menu"
          @click="toggleLeftDrawer"
          class="text-accent"
        />

        <q-toolbar-title class="text-weight-bold row items-center no-wrap">
          <q-icon name="shopping_cart" color="cyan-4" size="28px" class="q-mr-sm" />
          <span class="text-h6 neon-text-blue">GALAXY POS</span>
        </q-toolbar-title>

        <q-space />

        <!-- Status Indicators -->
        <div class="row items-center q-gutter-md">
          <q-badge
            :color="isOnline ? 'green-4' : 'red-5'"
            rounded
            class="q-px-sm glass-panel text-caption"
          >
            {{ isOnline ? 'ONLINE' : 'OFFLINE' }}
          </q-badge>

          <q-btn round flat icon="notifications" class="text-grey-4">
            <q-badge v-if="lowStockAlerts.length > 0" color="red" floating rounded>{{
              lowStockAlerts.length
            }}</q-badge>
            <q-menu class="glass-panel text-white bg-dark-glass" style="min-width: 300px">
              <q-list separator dark>
                <q-item-label header class="text-grey-5 uppercase">Notifications</q-item-label>

                <div v-if="lowStockAlerts.length === 0" class="q-pa-md text-center text-grey-5">
                  No new notifications
                </div>

                <q-item
                  v-for="(alert, index) in lowStockAlerts"
                  :key="index"
                  clickable
                  v-close-popup
                >
                  <q-item-section avatar>
                    <q-icon name="warning" color="orange-4" />
                  </q-item-section>
                  <q-item-section>
                    <q-item-label class="text-weight-bold"
                      >Low Stock: {{ alert.name }}</q-item-label
                    >
                    <q-item-label caption>Only {{ alert.stock }} items remaining</q-item-label>
                  </q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-btn>

          <q-avatar size="36px" class="glass-panel cursor-pointer">
            <img src="https://cdn.quasar.dev/img/boy-avatar.png" />
            <q-menu class="glass-panel text-white bg-dark-glass">
              <q-list style="min-width: 150px" dark>
                <q-item clickable v-close-popup>
                  <q-item-section>Profile</q-item-section>
                </q-item>
                <q-item clickable v-close-popup>
                  <q-item-section>Settings</q-item-section>
                </q-item>
                <q-separator dark />
                <q-item clickable v-close-popup>
                  <q-item-section class="text-red-4">Logout</q-item-section>
                </q-item>
              </q-list>
            </q-menu>
          </q-avatar>
        </div>
      </q-toolbar>
    </q-header>

    <!-- Glass Sidebar -->
    <q-drawer
      show-if-above
      v-model="leftDrawerOpen"
      side="left"
      :width="260"
      class="glass-panel no-border-right bg-dark-glass"
    >
      <div class="full-height column justify-between q-pa-md">
        <!-- Logo Area -->
        <div class="q-mb-lg q-pl-sm">
          <div class="text-h6 text-weight-bold row items-center no-wrap neon-text-blue q-mb-xs">
            <q-icon name="shopping_cart" size="24px" class="q-mr-sm" />
            GALAXY POS
          </div>
          <div class="text-caption text-grey-5">v2.0 • Antigravity</div>
        </div>

        <q-list padding>
          <q-item
            clickable
            v-ripple
            active-class="neon-active"
            to="/"
            exact
            class="rounded-borders q-mb-sm menu-item"
          >
            <q-item-section avatar><q-icon name="point_of_sale" /></q-item-section>
            <q-item-section class="text-weight-bold">POS Terminal</q-item-section>
          </q-item>

          <q-item
            clickable
            v-ripple
            active-class="neon-active"
            to="/inventory"
            class="rounded-borders q-mb-sm menu-item"
          >
            <q-item-section avatar><q-icon name="inventory_2" /></q-item-section>
            <q-item-section class="text-weight-bold">Inventory</q-item-section>
          </q-item>

          <q-item
            clickable
            v-ripple
            active-class="neon-active"
            to="/sales"
            class="rounded-borders q-mb-sm menu-item"
          >
            <q-item-section avatar><q-icon name="receipt_long" /></q-item-section>
            <q-item-section class="text-weight-bold">Sales History</q-item-section>
          </q-item>

          <q-item
            clickable
            v-ripple
            active-class="neon-active"
            to="/analytics"
            class="rounded-borders q-mb-sm menu-item"
          >
            <q-item-section avatar><q-icon name="analytics" /></q-item-section>
            <q-item-section class="text-weight-bold">Analytics</q-item-section>
          </q-item>
        </q-list>

        <!-- User Profile Card -->
        <div
          class="glass-panel q-pa-sm rounded-borders row items-center q-mt-auto cursor-pointer menu-item pop-up"
        >
          <q-avatar size="36px" class="bg-blue-grey-9 text-cyan-4"> JD </q-avatar>
          <div class="q-ml-sm">
            <div class="text-subtitle2 text-white">John DOE</div>
            <div class="text-caption text-grey-5">Admin</div>
          </div>
        </div>
      </div>
    </q-drawer>

    <!-- Page Container -->
    <q-page-container>
      <router-view v-slot="{ Component }">
        <transition
          enter-active-class="animated fadeIn"
          leave-active-class="animated fadeOut"
          mode="out-in"
        >
          <component :is="Component" />
        </transition>
      </router-view>
    </q-page-container>
  </q-layout>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { usePosStore } from 'stores/pos-store'
import { storeToRefs } from 'pinia'

const store = usePosStore()
const { lowStockAlerts } = storeToRefs(store)

const leftDrawerOpen = ref(false)
const isOnline = ref(navigator.onLine)

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value
}

const updateOnlineStatus = () => {
  isOnline.value = navigator.onLine
}

onMounted(() => {
  window.addEventListener('online', updateOnlineStatus)
  window.addEventListener('offline', updateOnlineStatus)
})

onUnmounted(() => {
  window.removeEventListener('online', updateOnlineStatus)
  window.removeEventListener('offline', updateOnlineStatus)
})
</script>
