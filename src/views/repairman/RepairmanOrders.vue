<script setup>
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../store/user'
import { fetchRepairmanOrders, acceptOrder, startOrder } from '../../api/orders'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const status = ref(1) // 1-待处理

const statusOptions = [
  { label: '待处理', value: 1 },
  { label: '处理中', value: 2 },
  { label: '待确认', value: 3 },
  { label: '已完成', value: 4 }
]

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

const loadData = async () => {
  const data = await fetchRepairmanOrders({
    page: page.value,
    pageSize: pageSize.value,
    status: status.value
  })
  tableData.value = (data.rows || []).map((row) => ({
    ...row,
    statusText: row.statusText || statusTextMap[row.status]
  }))
  total.value = data.total || 0
}

onMounted(loadData)

const handleFilterChange = () => {
  page.value = 1
  loadData()
}

const handlePageChange = (p) => {
  page.value = p
  loadData()
}

const handleView = (row) => {
  router.push(`/repairman/orders/detail/${row.id}`)
}

const handleAccept = async (row) => {
  await acceptOrder(row.id)
  ElMessage.success('接单成功')
  loadData()
}

const handleStart = async (row) => {
  await startOrder(row.id)
  ElMessage.success('开始维修')
  loadData()
}
</script>

<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>待办工单</span>
      </div>
    </template>
    <div class="toolbar">
      <el-select
        v-model="status"
        placeholder="状态筛选"
        style="width: 200px"
        @change="handleFilterChange"
      >
        <el-option
          v-for="item in statusOptions"
          :key="item.value"
          :label="item.label"
          :value="item.value"
        />
      </el-select>
    </div>
    <el-table :data="tableData" stripe style="width: 100%">
      <el-table-column prop="orderNo" label="工单编号" width="180" />
      <el-table-column prop="title" label="标题" min-width="160" />
      <el-table-column prop="faultTypeName" label="故障类型" min-width="140" />
      <el-table-column prop="ownerName" label="业主" width="100" />
      <el-table-column prop="addressDetail" label="地址" min-width="160" />
      <el-table-column prop="statusText" label="状态" width="90" />
      <el-table-column prop="dispatchTime" label="派单时间" width="160" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="handleView(row)">
            查看
          </el-button>
          <el-button
            v-if="row.status === 1"
            type="success"
            link
            @click="handleAccept(row)"
          >
            接单
          </el-button>
          <el-button
            v-if="row.status === 1 || row.status === 2"
            type="warning"
            link
            @click="handleStart(row)"
          >
            开始维修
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

