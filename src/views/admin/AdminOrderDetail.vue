<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchOrderDetail, dispatchOrder } from '../../api/orders'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const orderId = route.params.id

const order = ref(null)
const processList = ref([])

const assignDialogVisible = ref(false)
const assignForm = ref({
  repairmanId: ''
})

const repairmanOptions = [
  { id: 1, name: '张维修', skill: '电梯维护', score: 4.8 },
  { id: 2, name: '李师傅', skill: '水电维修', score: 4.6 }
]

const statusMap = {
  0: '待派单',
  1: '待处理',
  2: '处理中',
  3: '待确认',
  4: '已完成',
  5: '已取消',
  6: '已拒绝'
}

const loadDetail = async () => {
  const data = await fetchOrderDetail(orderId)
  const ownerDisplay =
    data.owner?.realName || data.owner?.name || data.ownerName || data.ownerRealName || ''

  const repairmanDisplay =
    data.process?.repairmanName ||
    data.repairmanName ||
    data.repairmanRealName ||
    data.repairman?.realName ||
    data.repairman?.name ||
    ''

  const p = data.process || {}
  const process = []
  if (p.assignTime) {
    process.push({
      time: p.assignTime,
      statusText: '派单',
      remark: ''
    })
  }
  if (p.acceptTime) {
    process.push({
      time: p.acceptTime,
      statusText: '接单',
      remark: ''
    })
  }
  if (p.startTime) {
    process.push({
      time: p.startTime,
      statusText: '开始维修',
      remark: ''
    })
  }
  if (p.endTime) {
    process.push({
      time: p.endTime,
      statusText: '完成维修',
      remark: p.processNote || ''
    })
  }

  order.value = {
    ...data,
    ownerDisplay,
    repairmanDisplay,
    statusText: data.statusText || statusMap[data.status]
  }
  processList.value = process
}

onMounted(loadDetail)

const openDispatchDialog = () => {
  assignForm.value.repairmanId = ''
  assignDialogVisible.value = true
}

const handleDispatchConfirm = async () => {
  if (!assignForm.value.repairmanId) {
    ElMessage.warning('请选择维修工')
    return
  }
  await dispatchOrder(orderId, assignForm.value.repairmanId)
  ElMessage.success('派单成功')
  assignDialogVisible.value = false
  loadDetail()
}

const goBack = () => {
  router.push('/admin/orders')
}
</script>

<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <div class="header-left">
          <el-button @click="goBack">返回</el-button>
          <span>工单详情 - {{ orderId }}</span>
        </div>
        <el-button
          v-if="order && order.status === 0"
          type="primary"
          size="small"
          @click="openDispatchDialog"
        >
          派单
        </el-button>
      </div>
    </template>
    <el-descriptions v-if="order" title="基础信息" :column="2" border>
      <el-descriptions-item label="工单编号">{{ order.orderNo }}</el-descriptions-item>
      <el-descriptions-item label="标题">{{ order.title }}</el-descriptions-item>
      <el-descriptions-item label="故障类型">{{ order.faultTypeName }}</el-descriptions-item>
      <el-descriptions-item label="状态">{{ order.statusText }}</el-descriptions-item>
      <el-descriptions-item label="业主">{{ order.ownerDisplay || order.ownerName || '' }}</el-descriptions-item>
      <el-descriptions-item label="维修工">
        {{ order.repairmanDisplay || order.repairmanName || '未派单' }}
      </el-descriptions-item>
      <el-descriptions-item label="描述" :span="2">
        {{ order.description }}
      </el-descriptions-item>
    </el-descriptions>

    <el-card class="sub-card" shadow="never" v-if="processList.length">
      <template #header>
        <span>处理流程</span>
      </template>
      <el-timeline>
        <el-timeline-item
          v-for="item in processList"
          :key="item.time"
          :timestamp="item.time"
        >
          <h4>{{ item.statusText }}</h4>
          <p>{{ item.remark }}</p>
        </el-timeline-item>
      </el-timeline>
    </el-card>

    <el-dialog
      v-model="assignDialogVisible"
      title="派单"
      width="520px"
    >
      <el-form :model="assignForm" label-width="90px">
        <el-form-item label="维修工">
          <el-select v-model="assignForm.repairmanId" placeholder="请选择维修工" style="width: 100%">
            <el-option
              v-for="item in repairmanOptions"
              :key="item.id"
              :label="`${item.name}（${item.skill}，评分 ${item.score}）`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="assignDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleDispatchConfirm">确 定</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<style scoped>
.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 12px;
}
</style>

