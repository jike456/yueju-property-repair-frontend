<script setup>
import { ref, onMounted } from 'vue'
import {
  fetchNotifications,
  markAllNotificationsRead,
  markNotificationRead
} from '../../api/notifications'
import { ElMessage } from 'element-plus'

const filter = ref('ALL')

const notifications = ref([])
const page = ref(1)
const pageSize = ref(10)
const total = ref(0)

const loadData = async () => {
  const isRead =
    filter.value === 'UNREAD' ? 0 : filter.value === 'READ' ? 1 : undefined
  const data = await fetchNotifications({
    page: page.value,
    pageSize: pageSize.value,
    isRead
  })
  notifications.value = data.rows || []
  total.value = data.total || 0
}

onMounted(loadData)

const handleFilterChange = () => {
  page.value = 1
  loadData()
}

const handleReadAll = async () => {
  await markAllNotificationsRead()
  ElMessage.success('已全部标记为已读')
  loadData()
}

const handleItemRead = async (item) => {
  if (item.isRead) return
  await markNotificationRead(item.id)
  item.isRead = 1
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
        <span>消息通知</span>
      </div>
    </template>
    <div class="toolbar">
      <el-radio-group v-model="filter" @change="handleFilterChange">
        <el-radio-button label="ALL">全部</el-radio-button>
        <el-radio-button label="UNREAD">未读</el-radio-button>
        <el-radio-button label="READ">已读</el-radio-button>
      </el-radio-group>
      <el-button text @click="handleReadAll">全部标记已读</el-button>
    </div>
    <el-empty v-if="!notifications.length" description="暂无消息" />
    <el-timeline v-else>
      <el-timeline-item
        v-for="item in notifications"
        :key="item.id"
        :timestamp="item.createTime"
      >
        <div class="item" @click="handleItemRead(item)">
          <div class="title">
            <span>{{ item.title }}</span>
            <el-tag
              v-if="!item.isRead"
              size="small"
              type="danger"
            >
              未读
            </el-tag>
          </div>
          <p class="content">{{ item.content }}</p>
        </div>
      </el-timeline-item>
    </el-timeline>
    <div class="pager" v-if="total">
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
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.item .title {
  display: flex;
  align-items: center;
  gap: 8px;
}

.content {
  margin-top: 4px;
  color: #909399;
}

.pager {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>


