<script setup>
import { ref } from 'vue'
import { computed } from 'vue'
import { useUserStore } from '../../store/user'
import { fetchUsers, addUser, updateUserStatus, deleteUser } from '../../api/user'
import { ElMessage, ElMessageBox } from 'element-plus'

const search = ref({
  role: '',
  status: '',
  keyword: ''
})

const roleOptions = [
  { label: '业主', value: 1 },
  { label: '维修工', value: 2 },
  { label: '管理员', value: 3 }
]

const statusOptions = [
  { label: '启用', value: 1 },
  { label: '禁用', value: 0 }
]

const tableData = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

const userStore = useUserStore()
const currentUserId = computed(() => userStore.user?.userId)

const addDialogVisible = ref(false)
const addForm = ref({
  username: '',
  password: '',
  realName: '',
  phone: '',
  role: 1,
  status: 1,
  idCard: '',
  buildingNo: '',
  unitNo: '',
  roomNo: '',
  area: '',
  moveInDate: '',
  skillType: '',
  workYears: ''
})

const loadData = async () => {
  const data = await fetchUsers({
    page: page.value,
    pageSize: pageSize.value,
    role: search.value.role || undefined,
    status: search.value.status || undefined,
    keyword: search.value.keyword || undefined
  })
  tableData.value = (data.rows || []).map((row) => ({
    ...row,
    roleText:
      row.role === 1 ? '业主' : row.role === 2 ? '维修工' : row.role === 3 ? '管理员' : row.role,
    statusText: row.status === 1 ? '启用' : '禁用'
  }))
  total.value = data.total || 0
}

loadData()

const handleSearch = () => {
  page.value = 1
  loadData()
}

const handleReset = () => {
  search.value = {
    role: '',
    status: '',
    keyword: ''
  }
  page.value = 1
  loadData()
}

const handlePageChange = (p) => {
  page.value = p
  loadData()
}

const openAddDialog = () => {
  addForm.value = {
    username: '',
    password: '',
    realName: '',
    phone: '',
    role: 1,
    status: 1,
    idCard: '',
    buildingNo: '',
    unitNo: '',
    roomNo: '',
    area: '',
    moveInDate: '',
    skillType: '',
    workYears: ''
  }
  addDialogVisible.value = true
}

const handleAddSubmit = async () => {
  const role = addForm.value.role
  await addUser({
    username: addForm.value.username,
    password: addForm.value.password,
    realName: addForm.value.realName,
    phone: addForm.value.phone,
    role,
    status: addForm.value.status,
    idCard: addForm.value.idCard,
    buildingNo: role === 1 ? addForm.value.buildingNo : undefined,
    unitNo: role === 1 ? addForm.value.unitNo : undefined,
    roomNo: role === 1 ? addForm.value.roomNo : undefined,
    area: role === 1 ? Number(addForm.value.area) || undefined : undefined,
    moveInDate: role === 1 ? addForm.value.moveInDate : undefined,
    skillType: role === 2 ? addForm.value.skillType : undefined,
    workYears: role === 2 ? Number(addForm.value.workYears) || undefined : undefined
  })
  ElMessage.success('新增用户成功')
  addDialogVisible.value = false
  loadData()
}

const toggleStatus = async (row) => {
  const newStatus = row.status === 1 ? 0 : 1
  const text = newStatus === 1 ? '启用' : '禁用'
  await ElMessageBox.confirm(`确认要${text}该用户吗？`, '提示', {
    type: 'warning'
  })
  await updateUserStatus(row.id, newStatus)
  ElMessage.success(`${text}成功`)
  loadData()
}

const handleDelete = async (row) => {
  if (!row?.id) return
  if (row.id === currentUserId.value) {
    ElMessage.warning('不能删除自己')
    return
  }
  await ElMessageBox.confirm('确认删除该用户？', '警告', { type: 'warning' })
  await deleteUser(row.id)
  ElMessage.success('删除成功')
  loadData()
}
</script>

<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>用户管理</span>
        <el-button type="primary" size="small" @click="openAddDialog">新增用户</el-button>
      </div>
    </template>
    <el-form :inline="true" :model="search" class="search-form">
      <el-form-item label="角色">
        <el-select
          v-model="search.role"
          placeholder="全部角色"
          clearable
          style="width: 220px"
        >
          <el-option
            v-for="item in roleOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="状态">
        <el-select
          v-model="search.status"
          placeholder="全部状态"
          clearable
          style="width: 220px"
        >
          <el-option
            v-for="item in statusOptions"
            :key="item.value"
            :label="item.label"
            :value="item.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-input
          v-model="search.keyword"
          placeholder="用户名 / 姓名 / 手机号"
          style="width: 220px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </el-form-item>
    </el-form>

    <el-table :data="tableData" stripe style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="username" label="用户名" width="140" />
      <el-table-column prop="realName" label="姓名" width="120" />
      <el-table-column prop="phone" label="手机号" width="140" />
      <el-table-column prop="roleText" label="角色" width="100" />
      <el-table-column prop="statusText" label="状态" width="80" />
      <el-table-column prop="createTime" label="创建时间" width="160" />
      <el-table-column prop="lastLoginTime" label="最后登录" width="160" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-space wrap>
            <el-button type="primary" link @click="toggleStatus(row)">
              {{ row.status === 1 ? '禁用' : '启用' }}
            </el-button>
            <el-button
              type="danger"
              link
              v-if="row.id !== currentUserId"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </el-space>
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
      v-model="addDialogVisible"
      title="新增用户"
      width="600px"
    >
      <el-form :model="addForm" label-width="90px">
        <el-form-item label="用户名">
          <el-input v-model="addForm.username" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="addForm.password" type="password" show-password />
        </el-form-item>
        <el-form-item label="真实姓名">
          <el-input v-model="addForm.realName" />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="addForm.phone" />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="addForm.role" style="width: 200px">
            <el-option
              v-for="item in roleOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-switch
            v-model="addForm.status"
            :active-value="1"
            :inactive-value="0"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
        <el-form-item label="身份证">
          <el-input v-model="addForm.idCard" />
        </el-form-item>

        <template v-if="addForm.role === 1">
          <el-divider>业主信息</el-divider>
          <el-form-item label="楼栋号">
            <el-input v-model="addForm.buildingNo" />
          </el-form-item>
          <el-form-item label="单元号">
            <el-input v-model="addForm.unitNo" />
          </el-form-item>
          <el-form-item label="房间号">
            <el-input v-model="addForm.roomNo" />
          </el-form-item>
          <el-form-item label="面积">
            <el-input v-model="addForm.area" />
          </el-form-item>
          <el-form-item label="入住日期">
            <el-date-picker
              v-model="addForm.moveInDate"
              type="date"
              placeholder="选择日期"
            />
          </el-form-item>
        </template>

        <template v-else-if="addForm.role === 2">
          <el-divider>维修工信息</el-divider>
          <el-form-item label="技能类型">
            <el-input v-model="addForm.skillType" />
          </el-form-item>
          <el-form-item label="工作年限">
            <el-input v-model="addForm.workYears" />
          </el-form-item>
        </template>
      </el-form>
      <template #footer>
        <el-button @click="addDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleAddSubmit">保 存</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<style scoped>
.search-form {
  margin-bottom: 12px;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>

