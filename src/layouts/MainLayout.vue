<script setup>
import { useRouter, useRoute } from 'vue-router'
import { useUserStore } from '../store/user'
import { computed } from 'vue'
import {
  Bell,
  House,
  Edit,
  List,
  PieChart,
  User,
  Notification
} from '@element-plus/icons-vue'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const role = computed(() => userStore.role)

const iconMap = {
  Bell,
  House,
  Edit,
  List,
  PieChart,
  User,
  Notification
}

const menusByRole = {
  OWNER: [
    { path: '/owner/home', label: '首页', icon: 'House' },
    { path: '/owner/repair/create', label: '我要报修', icon: 'Edit' },
    { path: '/owner/repair/list', label: '我的报修', icon: 'List' },
    { path: '/owner/notifications', label: '消息', icon: 'Bell' }
  ],
  REPAIRMAN: [
    { path: '/repairman/orders', label: '待办工单', icon: 'List' },
    { path: '/repairman/notifications', label: '消息', icon: 'Bell' }
  ],
  ADMIN: [
    { path: '/admin/dashboard', label: '数据统计', icon: 'PieChart' },
    { path: '/admin/users', label: '用户管理', icon: 'User' },
    { path: '/admin/announcements', label: '公告管理', icon: 'Notification' },
    { path: '/admin/orders', label: '工单管理', icon: 'List' },
    { path: '/admin/notifications', label: '消息', icon: 'Bell' }
  ]
}

const menus = computed(() => menusByRole[role.value] || [])

const activeMenu = computed(() => route.path)

const handleSelect = (index) => {
  router.push(index)
}

const handleLogout = () => {
  userStore.logout()
  router.push('/login')
}
</script>

<template>
  <el-container class="layout">
    <el-header class="layout-header">
      <div class="logo">悦居物业报修系统</div>
      <div class="header-right">
        <el-tooltip content="消息通知" placement="bottom">
          <el-badge :value="5" class="notification-badge">
            <el-button
              circle
              text
              @click="router.push(menus.find((m) => m.label === '消息')?.path || '/')"
            >
              <el-icon><Bell /></el-icon>
            </el-button>
          </el-badge>
        </el-tooltip>
        <el-dropdown>
          <span class="user-info">
            <el-avatar size="small">
              {{ userStore.user?.realName?.[0] || '用' }}
            </el-avatar>
            <span class="user-name">{{ userStore.user?.realName || '未登录' }}</span>
          </span>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item disabled>
                角色：{{ role || '未知' }}
              </el-dropdown-item>
              <el-dropdown-item divided @click="handleLogout">
                退出登录
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </div>
    </el-header>
    <el-container>
      <el-aside width="220px" class="layout-aside">
        <el-menu
          :default-active="activeMenu"
          class="menu"
          @select="handleSelect"
        >
          <el-menu-item
            v-for="item in menus"
            :key="item.path"
            :index="item.path"
          >
            <el-icon v-if="item.icon">
              <component :is="iconMap[item.icon]" />
            </el-icon>
            <span>{{ item.label }}</span>
          </el-menu-item>
        </el-menu>
      </el-aside>
      <el-main class="layout-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.layout {
  height: 100vh;
}

.layout-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: linear-gradient(90deg, #409eff, #66b1ff);
  color: #fff;
  padding: 0 24px;
}

.logo {
  font-size: 18px;
  font-weight: 600;
  letter-spacing: 2px;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.user-info {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  color: #fff;
}

.user-name {
  font-size: 14px;
}

.layout-aside {
  border-right: 1px solid #ebeef5;
}

.layout-main {
  background-color: #f5f7fa;
  padding: 16px;
}

.menu {
  border-right: none;
}

.notification-badge {
  margin-right: 4px;
}
</style>

