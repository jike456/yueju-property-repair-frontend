<script setup>
import { onMounted, ref } from 'vue'
import * as echarts from 'echarts'
import {
  fetchFaultTypeDistribution,
  fetchOrderCompletionTrend,
  fetchRepairmanRanking
} from '../../api/statistics'

const summaryCards = ref([
  { label: '工单总数', value: 0, type: 'primary' },
  { label: '待处理工单', value: 0, type: 'warning' },
  { label: '已完成工单', value: 0, type: 'success' },
  { label: '维修工数量', value: 0, type: 'info' }
])

const faultTypeChartRef = ref(null)
const trendChartRef = ref(null)

const rankingData = ref([])

const initFaultTypeChart = (data) => {
  const dom = faultTypeChartRef.value
  if (!dom) return
  const chart = echarts.init(dom)
  chart.setOption({
    tooltip: {
      trigger: 'item',
      formatter: '{b}<br/>数量：{c}（{d}%）'
    },
    legend: {
      orient: 'vertical',
      right: 0,
      top: 'middle',
      itemWidth: 12,
      itemHeight: 8,
      textStyle: {
        fontSize: 12
      }
    },
    color: [
      '#409EFF',
      '#67C23A',
      '#E6A23C',
      '#F56C6C',
      '#909399',
      '#9B59B6',
      '#1ABC9C',
      '#F39C12'
    ],
    series: [
      {
        type: 'pie',
        radius: ['40%', '65%'],
        center: ['40%', '50%'],
        avoidLabelOverlap: true,
        label: {
          show: true,
          formatter: '{b}',
          overflow: 'truncate',
          width: 80
        },
        labelLine: {
          length: 12,
          length2: 8
        },
        data: data.map((item) => ({
          name: item.typeName,
          value: item.count
        }))
      }
    ]
  })
}

const initTrendChart = (data) => {
  const dom = trendChartRef.value
  if (!dom) return
  const chart = echarts.init(dom)
  chart.setOption({
    tooltip: { trigger: 'axis' },
    legend: { data: ['总数', '已完成'] },
    xAxis: { type: 'category', data: data.map((i) => i.date) },
    yAxis: { type: 'value' },
    series: [
      {
        name: '总数',
        type: 'line',
        data: data.map((i) => i.total)
      },
      {
        name: '已完成',
        type: 'line',
        data: data.map((i) => i.completed)
      }
    ]
  })
}

const formatDate = (d) => {
  const year = d.getFullYear()
  const month = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

onMounted(async () => {
  try {
    // 默认统计最近 7 天
    const end = new Date()
    const start = new Date()
    start.setDate(end.getDate() - 6)

    const [faultType, trend, ranking] = await Promise.all([
      fetchFaultTypeDistribution({}),
      fetchOrderCompletionTrend({
        startDate: formatDate(start),
        endDate: formatDate(end),
        interval: 'day'
      }),
      fetchRepairmanRanking({})
    ])

    initFaultTypeChart(faultType || [])
    initTrendChart(trend || [])
    rankingData.value = ranking || []

    const totalOrders = trend?.reduce((sum, i) => sum + (i.total || 0), 0) || 0
    const completedOrders = trend?.reduce((sum, i) => sum + (i.completed || 0), 0) || 0

    summaryCards.value = [
      { label: '工单总数', value: totalOrders, type: 'primary' },
      { label: '待处理工单', value: totalOrders - completedOrders, type: 'warning' },
      { label: '已完成工单', value: completedOrders, type: 'success' },
      { label: '维修工数量', value: rankingData.value.length, type: 'info' }
    ]
  } catch (e) {
    // 接口失败时不阻塞页面，其余卡片/图表可按返回部分渲染
    console.error(e)
  }
})
</script>

<template>
  <div class="dashboard">
    <el-row :gutter="16">
      <el-col
        v-for="item in summaryCards"
        :key="item.label"
        :span="6"
      >
        <el-card shadow="hover">
          <div class="summary-label">{{ item.label }}</div>
          <div class="summary-value">{{ item.value }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 16px">
      <el-col :span="12">
        <el-card shadow="hover" style="height: 320px">
          <template #header>
            <span>报修类型分布</span>
          </template>
          <div ref="faultTypeChartRef" class="chart"></div>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover" style="height: 320px">
          <template #header>
            <span>工单完成率趋势</span>
          </template>
          <div ref="trendChartRef" class="chart"></div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" style="margin-top: 16px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>
            <span>维修工绩效排行</span>
          </template>
          <el-table :data="rankingData" size="small">
            <el-table-column prop="name" label="姓名" />
            <el-table-column prop="completedCount" label="完成工单数" />
            <el-table-column prop="avgScore" label="平均评分" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.summary-label {
  font-size: 14px;
  color: #909399;
}

.summary-value {
  margin-top: 8px;
  font-size: 24px;
  font-weight: 600;
}

.chart {
  height: 240px;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>

