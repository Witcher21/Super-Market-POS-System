<template>
  <q-page class="q-pa-md">
    <div class="row q-col-gutter-md">
      <!-- Stats Cards -->
      <div class="col-12 col-md-3" v-for="stat in stats" :key="stat.title">
        <q-card class="glass-card q-pa-md">
          <div class="row justify-between items-center">
            <div>
              <div class="text-caption text-grey-4">{{ stat.title }}</div>
              <div class="text-h4 text-weight-bold" :class="stat.color">{{ stat.value }}</div>
            </div>
            <q-icon :name="stat.icon" size="48px" :color="stat.iconColor" class="opacity-50" />
          </div>
        </q-card>
      </div>

      <!-- Main Chart -->
      <div class="col-12 col-md-8">
        <q-card class="glass-card q-pa-md" style="height: 400px">
          <div class="text-h6 q-mb-md neon-text-blue">Real-time Sales Velocity</div>
          <apexchart type="area" height="350" :options="chartOptions" :series="series"></apexchart>
        </q-card>
      </div>

      <!-- Top Products -->
      <div class="col-12 col-md-4">
        <q-card class="glass-card full-height q-pa-md">
          <div class="text-h6 q-mb-md neon-text-green">Top Performing Items</div>
          <q-list dark separator>
            <q-item v-for="(item, i) in topProducts" :key="i">
              <q-item-section avatar>
                <q-avatar rounded color="grey-9" text-color="white">{{ i + 1 }}</q-avatar>
              </q-item-section>
              <q-item-section>
                <q-item-label>{{ item.name }}</q-item-label>
                <q-item-label caption>{{ item.sold }} units sold</q-item-label>
              </q-item-section>
              <q-item-section side>
                <div class="text-green-4 text-weight-bold">+{{ item.growth }}%</div>
              </q-item-section>
            </q-item>
          </q-list>
        </q-card>
      </div>
    </div>
  </q-page>
</template>

<script setup>
import { ref } from 'vue'
import VueApexCharts from 'vue3-apexcharts'

const apexchart = VueApexCharts

const stats = [
  {
    title: 'Total Revenue',
    value: '$12,450',
    icon: 'payments',
    color: 'neon-text-green',
    iconColor: 'green',
  },
  { title: 'Total Sales', value: '1,205', icon: 'receipt', color: 'text-white', iconColor: 'blue' },
  {
    title: 'Avg. Transaction',
    value: '$42.30',
    icon: 'trending_up',
    color: 'text-cyan-4',
    iconColor: 'cyan',
  },
  {
    title: 'Active Terminals',
    value: '3/4',
    icon: 'computer',
    color: 'text-orange-4',
    iconColor: 'orange',
  },
]

const topProducts = [
  { name: 'Neon Soda', sold: 450, growth: 12 },
  { name: 'Cyber Chips', sold: 320, growth: 8 },
  { name: 'Quantum Water', sold: 210, growth: 24 },
  { name: 'Holo-Tech Bar', sold: 180, growth: 5 },
]

const series = ref([
  {
    name: 'Sales',
    data: [31, 40, 28, 51, 42, 109, 100],
  },
])

const chartOptions = ref({
  chart: {
    type: 'area',
    toolbar: { show: false },
    background: 'transparent',
  },
  theme: { mode: 'dark' },
  stroke: { curve: 'smooth', colors: ['#00f3ff'] },
  fill: {
    type: 'gradient',
    gradient: {
      shadeIntensity: 1,
      opacityFrom: 0.7,
      opacityTo: 0.1,
      stops: [0, 90, 100],
    },
  },
  xaxis: {
    categories: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', '23:59'],
    labels: { style: { colors: '#94a3b8' } },
  },
  yaxis: {
    labels: { style: { colors: '#94a3b8' } },
  },
  grid: {
    borderColor: 'rgba(255,255,255,0.1)',
  },
  dataLabels: { enabled: false },
  tooltip: { theme: 'dark' },
})
</script>
