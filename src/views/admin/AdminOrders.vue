<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { fetchAllOrders, dispatchOrder } from '../../api/orders'
import { ElMessage } from 'element-plus'

const router = useRouter()

const search = ref({
  status: '',
  priority: '',
  owner: '',
  repairman: ''
})

const statusOptions = [
  { label: '待派单', value: 0 },
  { label: '待处理', value: 1 },
  { label: '处理中', value: 2 },
  { label: '待确认', value: 3 },
  { label: '已完成', value: 4 },
  { label: '已取消', value: 5 },
  { label: '已拒绝', value: 6 }
]

const priorityOptions = [
  { label: '低', value: 1 },
  { label: '中', value: 2 },
  { label: '高', value: 3 },
  { label: '紧急', value: 4 }
]

const tableData = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

const dispatchDialogVisible = ref(false)
const currentOrder = ref(null)
const dispatchForm = ref({
  repairmanId: null
})
// 这里简单静态示例，实际可换成后端返回的维修工列表接口
const repairmanOptions = ref([
  { id: 1, name: '张维修', skill: '电梯维护', score: 4.8 },
  { id: 2, name: '李师傅', skill: '水电维修', score: 4.6 }
])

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
  const data = await fetchAllOrders({
    page: page.value,
    pageSize: pageSize.value,
    status: search.value.status || undefined,
    priority: search.value.priority || undefined,
    ownerId: search.value.owner || undefined,
    repairmanId: search.value.repairman || undefined
  })
  tableData.value = (data.rows || []).map((row) => {
    const ownerDisplay =
      row.ownerName ||
      row.ownerRealName ||
      (row.owner && (row.owner.realName || row.owner.name)) ||
      row.ownerId

    const repairmanDisplay =
      row.repairmanName ||
      row.repairmanRealName ||
      (row.repairman && (row.repairman.realName || row.repairman.name)) ||
      row.repairmanId

    return {
      ...row,
      ownerDisplay,
      repairmanDisplay,
      statusText: row.statusText || statusTextMap[row.status],
      priorityText: row.priorityText || priorityTextMap[row.priority]
    }
  })
  total.value = data.total || 0
}

loadData()

const handleSearch = () => {
  page.value = 1
  loadData()
}

const handleReset = () => {
  search.value = {
    status: '',
    priority: '',
    owner: '',
    repairman: ''
  }
  page.value = 1
  loadData()
}

const handlePageChange = (p) => {
  page.value = p
  loadData()
}

const openDispatchDialog = (row) => {
  currentOrder.value = row
  dispatchForm.value.repairmanId = null
  dispatchDialogVisible.value = true
}

const handleDispatchConfirm = async () => {
  if (!dispatchForm.value.repairmanId || !currentOrder.value) {
    ElMessage.warning('请选择维修工')
    return
  }
  await dispatchOrder(currentOrder.value.id, dispatchForm.value.repairmanId)
  ElMessage.success('派单成功')
  dispatchDialogVisible.value = false
  loadData()
}
</script>

<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>工单管理</span>
      </div>
    </template>
    <el-form :inline="true" :model="search" class="search-form">
      <el-form-item label="状态">
        <el-select
          v-model="search.status"
          placeholder="全部"
          clearable
          style="width: 160px"
        >
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="优先级">
        <el-select
          v-model="search.priority"
          placeholder="全部"
          clearable
          style="width: 160px"
        >
          <el-option
            v-for="item in priorityOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="业主">
        <el-input
          v-model="search.owner"
          placeholder="业主ID（可按需调整）"
        />
      </el-form-item>
      <el-form-item label="维修工">
        <el-input
          v-model="search.repairman"
          placeholder="维修工ID（可按需调整）"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="tableData" stripe style="width: 100%">
      <el-table-column prop="orderNo" label="工单编号" width="180" />
      <el-table-column prop="title" label="标题" min-width="160" />
      <el-table-column prop="faultTypeName" label="故障类型" min-width="140" />
      <el-table-column prop="ownerDisplay" label="业主" width="120" />
      <el-table-column prop="repairmanDisplay" label="维修工" width="120" />
      <el-table-column prop="statusText" label="状态" width="90" />
      <el-table-column prop="priorityText" label="优先级" width="80" />
      <el-table-column prop="createTime" label="创建时间" width="160" />
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="router.push(`/admin/orders/detail/${row.id}`)">
            详情
          </el-button>
          <el-button
            v-if="row.status === 0" 
            type="warning"
            link
            @click="openDispatchDialog(row)"
          >
            派单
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

    <el-dialog
      v-model="dispatchDialogVisible"
      title="派单"
      width="520px"
    >
      <el-form :model="dispatchForm" label-width="90px">
        <el-form-item label="维修工">
          <el-select
            v-model="dispatchForm.repairmanId"
            placeholder="请选择维修工"
            style="width: 100%"
          >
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
        <el-button @click="dispatchDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleDispatchConfirm">确 定</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<style scoped>
.search-form {
  margin-bottom: 12px;
}

.pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>

