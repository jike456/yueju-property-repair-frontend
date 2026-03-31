<script setup>
import { ref } from 'vue'
import {
  fetchAnnouncements,
  fetchAnnouncementDetail,
  createAnnouncement,
  updateAnnouncement,
  publishAnnouncement
} from '../../api/announcements'
import { ElMessage, ElMessageBox } from 'element-plus'

const status = ref('')
const tableData = ref([])
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

const editDialogVisible = ref(false)
const editingRow = ref(null)
const isCreating = ref(false)
const saving = ref(false)

const statusMap = {
  0: '草稿',
  1: '已发布',
  2: '已过期'
}

const topStatusMap = {
  0: '普通',
  1: '置顶'
}

const loadData = async () => {
  const data = await fetchAnnouncements({
    page: page.value,
    pageSize: pageSize.value,
    status: status.value === '' ? undefined : status.value
  })
  tableData.value = (data.rows || []).map((row) => ({
    ...row,
    statusText: statusMap[row.status] ?? row.status
  }))
  total.value = data.total || 0
}

loadData()

const handleFilterChange = () => {
  page.value = 1
  loadData()
}

const handlePageChange = (p) => {
  page.value = p
  loadData()
}

const openCreateDialog = () => {
  isCreating.value = true
  editingRow.value = {
    title: '',
    content: '',
    expireTime: '',
    topStatus: 0,
    status: 0
  }
  editDialogVisible.value = true
}

const openEditDialog = async (row) => {
  isCreating.value = false
  const detail = await fetchAnnouncementDetail(row.id)
  editingRow.value = {
    id: row.id,
    title: detail.title,
    content: detail.content,
    expireTime: detail.expireTime || '',
    topStatus: typeof detail.topStatus === 'number' ? detail.topStatus : 0,
    status: typeof detail.status === 'number' ? detail.status : row.status
  }
  editDialogVisible.value = true
}

const handleSaveDraft = async () => {
  if (!editingRow.value?.title || !editingRow.value?.content) {
    ElMessage.warning('标题和内容为必填')
    return
  }
  saving.value = true
  try {
    if (isCreating.value) {
      await createAnnouncement({
        title: editingRow.value.title,
        content: editingRow.value.content,
        expireTime: editingRow.value.expireTime || undefined,
        topStatus: editingRow.value.topStatus,
        status: 0
      })
      ElMessage.success('草稿已保存')
    } else {
      await updateAnnouncement(editingRow.value.id, {
        title: editingRow.value.title,
        content: editingRow.value.content,
        expireTime: editingRow.value.expireTime || undefined,
        topStatus: editingRow.value.topStatus
        // PUT 时不传 status 表示不改状态
      })
      ElMessage.success('已保存')
    }
    editDialogVisible.value = false
    loadData()
  } finally {
    saving.value = false
  }
}

const handleSaveAndPublish = async () => {
  if (!editingRow.value?.title || !editingRow.value?.content) {
    ElMessage.warning('标题和内容为必填')
    return
  }
  saving.value = true
  try {
    if (isCreating.value) {
      await createAnnouncement({
        title: editingRow.value.title,
        content: editingRow.value.content,
        expireTime: editingRow.value.expireTime || undefined,
        topStatus: editingRow.value.topStatus,
        status: 1
      })
      ElMessage.success('已发布')
    } else {
      await updateAnnouncement(editingRow.value.id, {
        title: editingRow.value.title,
        content: editingRow.value.content,
        expireTime: editingRow.value.expireTime || undefined,
        topStatus: editingRow.value.topStatus
      })
      await publishAnnouncement(editingRow.value.id)
      ElMessage.success('已发布')
    }
    editDialogVisible.value = false
    loadData()
  } finally {
    saving.value = false
  }
}

const handlePublishFromList = async (row) => {
  await ElMessageBox.confirm('确认发布该公告吗？', '提示', { type: 'warning' })
  await publishAnnouncement(row.id)
  ElMessage.success('已发布')
  loadData()
}
</script>

<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>公告管理</span>
        <el-button type="primary" size="small" @click="openCreateDialog">
          新增公告
        </el-button>
      </div>
    </template>
    <div class="toolbar">
      <el-select
        v-model="status"
        placeholder="状态筛选"
        style="width: 200px"
        clearable
        @change="handleFilterChange"
      >
        <el-option label="草稿" :value="0" />
        <el-option label="已发布" :value="1" />
        <el-option label="已过期" :value="2" />
      </el-select>
    </div>
    <el-table :data="tableData" stripe style="width: 100%">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="title" label="标题" min-width="200" />
      <el-table-column prop="summary" label="内容摘要" min-width="260" />
      <el-table-column prop="publishTime" label="发布时间" width="160" />
      <el-table-column prop="expireTime" label="过期时间" width="160" />
      <el-table-column prop="statusText" label="状态" width="90" />
      <el-table-column prop="top" label="置顶" width="80" />
      <el-table-column prop="views" label="浏览次数" width="100" />
      <el-table-column label="操作" width="200" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="openEditDialog(row)">查看 / 编辑</el-button>
          <el-button
            v-if="row.status === 0"
            type="success"
            link
            @click="handlePublishFromList(row)"
          >
            发布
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
      v-model="editDialogVisible"
      :title="isCreating ? '新增公告' : '编辑公告'"
      width="640px"
    >
      <el-form :model="editingRow" label-width="90px" v-if="editingRow">
        <el-form-item label="标题">
          <el-input v-model="editingRow.title" />
        </el-form-item>
        <el-form-item label="内容" required>
          <el-input v-model="editingRow.content" type="textarea" :rows="8" />
        </el-form-item>
        <el-form-item label="过期时间">
          <el-date-picker
            v-model="editingRow.expireTime"
            type="datetime"
            value-format="YYYY-MM-DD HH:mm:ss"
            placeholder="可选"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="置顶">
          <el-select v-model="editingRow.topStatus" style="width: 200px">
            <el-option :label="topStatusMap[0]" :value="0" />
            <el-option :label="topStatusMap[1]" :value="1" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">关 闭</el-button>
        <el-button :loading="saving" @click="handleSaveDraft">保存草稿</el-button>
        <el-button :loading="saving" type="primary" @click="handleSaveAndPublish">
          保存并发布
        </el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<style scoped>
.toolbar {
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

