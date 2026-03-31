<script setup>
import { ref, onMounted } from 'vue'
import { ElMessageBox, ElMessage } from 'element-plus'
import { fetchMyOrders, cancelOrder } from '../../api/orders'

const status = ref('ALL')

const tableData = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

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

const loadData = async () => {
  const data = await fetchMyOrders({
    page: page.value,
    pageSize: pageSize.value,
    status: status.value === 'ALL' ? undefined : status.value
  })
  tableData.value = (data.rows || []).map((row) => ({
    ...row,
    statusText: row.statusText || statusTextMap[row.status] || row.status,
    priorityText: row.priorityText || priorityTextMap[row.priority] || row.priority
  }))
  total.value = data.total || 0
}

onMounted(loadData)

const handleView = (row) => {
  window.location.href = `/owner/repair/detail/${row.id}`
}

const canCancel = (row) => {
  // 结合文档：仅待派单、待处理等状态可取消
  return row.status === 0 || row.status === 1
}

const handleCancel = async (row) => {
  try {
    await ElMessageBox.confirm('确定要取消该报修工单吗？', '提示', {
      type: 'warning'
    })
    await cancelOrder(row.id, '')
    ElMessage.success('工单已取消')
    loadData()
  } catch (e) {
    // 用户取消对话框或请求失败都不用额外提示
  }
}

const handlePageChange = (p) => {
  page.value = p
  loadData()
}
</script>

<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>我的报修</span>
      </div>
    </template>
    <div class="toolbar">
      <el-select v-model="status" placeholder="状态筛选" style="width: 200px">
        <el-option label="全部" value="ALL" />
        <el-option label="待派单" value="TO_ASSIGN" />
        <el-option label="待处理" value="TO_PROCESS" />
        <el-option label="处理中" value="PROCESSING" />
        <el-option label="待确认" value="TO_CONFIRM" />
        <el-option label="已完成" value="FINISHED" />
        <el-option label="已取消" value="CANCELLED" />
      </el-select>
    </div>
    <el-table :data="tableData" stripe style="width: 100%">
      <el-table-column prop="orderNo" label="工单编号" width="180" />
      <el-table-column prop="title" label="标题" min-width="180" />
      <el-table-column prop="faultTypeName" label="故障类型" min-width="160" />
      <el-table-column prop="statusText" label="状态" width="100" />
      <el-table-column prop="priorityText" label="优先级" width="80" />
      <el-table-column prop="createTime" label="创建时间" width="160" />
      <el-table-column prop="appointmentTime" label="预约时间" width="160" />
      <el-table-column prop="repairmanName" label="维修工" width="100" />
      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleView(row)">
            查看
          </el-button>
          <el-button
            v-if="canCancel(row)"
            type="danger"
            link
            @click="handleCancel(row)"
          >
            取消
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <div class="pager">
      <el-pagination
        :total="total"
        layout="prev, pager, next"
        :page-size="pageSize"
        :current-page="page"
        @current-change="handlePageChange"
      />
    </div>
  </el-card>
</template>

<style scoped>
.toolbar {
  margin-bottom: 12px;
}

.pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>

