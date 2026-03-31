<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchOrderDetail, fetchEvaluation } from '../../api/orders'

const route = useRoute()
const router = useRouter()
const orderId = route.params.id

const order = ref(null)
const timeline = ref([])
const evaluation = ref(null)

const statusTextMap = {
  0: '待派单',
  1: '待处理',
  2: '处理中',
  3: '待确认',
  4: '已完成',
  5: '已取消',
  6: '已拒绝'
}

const priorityTextMap = {
  1: '低',
  2: '中',
  3: '高',
  4: '紧急'
}

const statusCanEvaluate = [3, 4] // 待确认 / 已完成

const canEvaluate = computed(() => {
  if (!order.value) return false
  return statusCanEvaluate.includes(order.value.status) && !evaluation.value
})

onMounted(async () => {
  const detail = await fetchOrderDetail(orderId)
  const process = detail.process || null

  const statusText =
    detail.statusText || statusTextMap[detail.status] || detail.status
  const priorityText =
    detail.priorityText || priorityTextMap[detail.priority] || detail.priority

  const repairmanName =
    detail.repairmanName ||
    detail.repairmanRealName ||
    process?.repairmanName ||
    ''

  // 兼容：有的接口返回 processList 数组，有的返回 process 单对象
  const processTimeline = (() => {
    if (Array.isArray(detail.processList)) return detail.processList
    if (!process || typeof process !== 'object') return []

    const items = []
    if (process.assignTime) {
      items.push({
        time: process.assignTime,
        statusText: '派单',
        remark: ''
      })
    }
    if (process.acceptTime) {
      items.push({
        time: process.acceptTime,
        statusText: '接单',
        remark: ''
      })
    }
    if (process.startTime) {
      items.push({
        time: process.startTime,
        statusText: '开始维修',
        remark: ''
      })
    }
    if (process.endTime) {
      items.push({
        time: process.endTime,
        statusText: '完成维修',
        remark: process.processNote || ''
      })
    }
    return items
  })()

  order.value = {
    ...detail,
    statusText,
    priorityText,
    repairmanName
  }
  timeline.value = processTimeline
  try {
    evaluation.value = await fetchEvaluation(orderId)
  } catch (e) {
    evaluation.value = null
  }
})

const goEvaluate = () => {
  router.push(`/owner/repair/${orderId}/evaluate`)
}
</script>

<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>报修详情</span>
      </div>
    </template>
    <el-descriptions v-if="order" title="基础信息" :column="2" border>
      <el-descriptions-item label="工单编号">{{ order.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="标题">{{ order.title }}</el-descriptions-item>
      <el-descriptions-item label="故障类型">{{ order.faultTypeName }}</el-descriptions-item>
      <el-descriptions-item label="状态">{{ order.statusText }}</el-descriptions-item>
      <el-descriptions-item label="优先级">{{ order.priorityText }}</el-descriptions-item>
      <el-descriptions-item label="预约时间">{{ order.appointmentTime }}</el-descriptions-item>
      <el-descriptions-item label="创建时间">{{ order.createTime }}</el-descriptions-item>
      <el-descriptions-item label="地址">{{ order.addressDetail }}</el-descriptions-item>
    </el-descriptions>

    <el-card class="sub-card" shadow="never">
      <template #header>
        <div class="sub-header">
          <span>处理过程</span>
          <span
            v-if="order"
            class="repairman"
          >
            维修工：{{ order.repairmanName || '未派单' }}
          </span>
        </div>
      </template>
      <el-timeline>
        <el-timeline-item
          v-for="item in timeline"
          :key="item.time"
          :timestamp="item.time"
        >
          <h4>{{ item.statusText }}</h4>
          <p>{{ item.remark }}</p>
        </el-timeline-item>
      </el-timeline>
    </el-card>

    <el-card class="sub-card" shadow="never">
      <template #header>
        <div class="sub-header">
          <span>评价信息</span>
          <el-button
            v-if="canEvaluate"
            type="primary"
            size="small"
            @click="goEvaluate"
          >
            去评价
          </el-button>
        </div>
      </template>
      <div v-if="evaluation">
        <p>评分：{{ evaluation.score }}</p>
        <p v-if="evaluation.content">评价内容：{{ evaluation.content }}</p>
      </div>
      <div v-else class="no-eval">暂无评价</div>
    </el-card>
  </el-card>
</template>

<style scoped>
.sub-card {
  margin-top: 16px;
}

.sub-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.repairman {
  font-size: 13px;
  color: #909399;
}

.no-eval {
  color: #909399;
}
</style>

