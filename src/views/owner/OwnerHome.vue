<script setup>
import { onMounted, ref } from 'vue'
import { fetchLatestAnnouncements } from '../../api/announcements'

const announcements = ref([])

onMounted(async () => {
  const list = await fetchLatestAnnouncements(5)
  announcements.value = list || []
})
</script>

<template>
  <div class="owner-home">
    <el-row :gutter="16">
      <el-col :span="16">
        <el-card shadow="hover" class="welcome-card">
          <div class="welcome-top">
            <div>
              <h2>欢迎回来，业主您好</h2>
              <p class="desc">在这里可以快速发起报修、查看工单进度和系统公告。</p>
            </div>
            <el-button type="primary" size="large" @click="$router.push('/owner/repair/create')">
              我要报修
            </el-button>
          </div>
        </el-card>

        <el-card shadow="hover" class="announcement-card">
          <template #header>
            <div class="card-header">
              <span>最新公告</span>
            </div>
          </template>
          <el-timeline>
            <el-timeline-item
              v-for="item in announcements"
              :key="item.id"
              :timestamp="item.publishTime"
            >
              <h4>{{ item.title }}</h4>
              <p class="summary">{{ item.summary || item.content }}</p>
            </el-timeline-item>
          </el-timeline>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card shadow="hover" class="quick-card">
          <template #header>
            <div class="card-header">
              <span>快捷入口</span>
            </div>
          </template>
          <el-space direction="vertical" fill>
            <el-button type="primary" plain block @click="$router.push('/owner/repair/list')">
              我的报修
            </el-button>
            <el-button block @click="$router.push('/owner/notifications')">
              消息中心
            </el-button>
          </el-space>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<style scoped>
.owner-home {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.welcome-card {
  margin-bottom: 16px;
}

.welcome-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.desc {
  color: #909399;
  margin-top: 8px;
}

.announcement-card {
  margin-top: 8px;
}

.quick-card {
  height: 100%;
}

.card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.summary {
  margin-top: 4px;
  color: #909399;
  font-size: 13px;
}
</style>

