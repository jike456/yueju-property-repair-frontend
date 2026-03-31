import { createRouter, createWebHistory } from 'vue-router'

const Login = () => import('../views/auth/Login.vue')
const Register = () => import('../views/auth/Register.vue')

const OwnerLayout = () => import('../views/layouts/OwnerLayout.vue')
const RepairmanLayout = () => import('../views/layouts/RepairmanLayout.vue')
const AdminLayout = () => import('../views/layouts/AdminLayout.vue')

const OwnerHome = () => import('../views/owner/OwnerHome.vue')
const OwnerRepairCreate = () => import('../views/owner/OwnerRepairCreate.vue')
const OwnerRepairList = () => import('../views/owner/OwnerRepairList.vue')
const OwnerRepairDetail = () => import('../views/owner/OwnerRepairDetail.vue')
const OwnerRepairEvaluate = () => import('../views/owner/OwnerRepairEvaluate.vue')

const RepairmanOrders = () => import('../views/repairman/RepairmanOrders.vue')
const RepairmanOrderDetail = () => import('../views/repairman/RepairmanOrderDetail.vue')

const AdminDashboard = () => import('../views/admin/AdminDashboard.vue')
const AdminUsers = () => import('../views/admin/AdminUsers.vue')
const AdminAnnouncements = () => import('../views/admin/AdminAnnouncements.vue')
const AdminOrders = () => import('../views/admin/AdminOrders.vue')
const AdminOrderDetail = () => import('../views/admin/AdminOrderDetail.vue')

const Notifications = () => import('../views/common/Notifications.vue')

export const basicRoutes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { public: true }
  },
  {
    path: '/register',
    name: 'Register',
    component: Register,
    meta: { public: true }
  },
  {
    path: '/',
    redirect: '/owner/home'
  },
  {
    path: '/owner',
    component: OwnerLayout,
    meta: { requiresAuth: true, role: 'OWNER' },
    children: [
      {
        path: 'home',
        name: 'OwnerHome',
        component: OwnerHome
      },
      {
        path: 'repair/create',
        name: 'OwnerRepairCreate',
        component: OwnerRepairCreate
      },
      {
        path: 'repair/list',
        name: 'OwnerRepairList',
        component: OwnerRepairList
      },
      {
        path: 'repair/detail/:id',
        name: 'OwnerRepairDetail',
        component: OwnerRepairDetail
      },
      {
        path: 'repair/:orderId/evaluate',
        name: 'OwnerRepairEvaluate',
        component: OwnerRepairEvaluate
      },
      {
        path: 'notifications',
        name: 'OwnerNotifications',
        component: Notifications
      }
    ]
  },
  {
    path: '/repairman',
    component: RepairmanLayout,
    meta: { requiresAuth: true, role: 'REPAIRMAN' },
    children: [
      {
        path: 'orders',
        name: 'RepairmanOrders',
        component: RepairmanOrders
      },
      {
        path: 'orders/detail/:id',
        name: 'RepairmanOrderDetail',
        component: RepairmanOrderDetail
      },
      {
        path: 'notifications',
        name: 'RepairmanNotifications',
        component: Notifications
      }
    ]
  },
  {
    path: '/admin',
    component: AdminLayout,
    meta: { requiresAuth: true, role: 'ADMIN' },
    children: [
      {
        path: 'dashboard',
        name: 'AdminDashboard',
        component: AdminDashboard
      },
      {
        path: 'users',
        name: 'AdminUsers',
        component: AdminUsers
      },
      {
        path: 'announcements',
        name: 'AdminAnnouncements',
        component: AdminAnnouncements
      },
      {
        path: 'orders',
        name: 'AdminOrders',
        component: AdminOrders
      },
      {
        path: 'orders/detail/:id',
        name: 'AdminOrderDetail',
        component: AdminOrderDetail
      },
      {
        path: 'notifications',
        name: 'AdminNotifications',
        component: Notifications
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes: basicRoutes
})

router.beforeEach((to, from, next) => {
  const token = localStorage.getItem('token')
  const userStr = localStorage.getItem('user')
  const user = userStr ? JSON.parse(userStr) : null

  if (to.meta.public) {
    return next()
  }

  if (to.meta.requiresAuth && !token) {
    return next({ path: '/login', replace: true })
  }

  if (to.meta.role && user && user.role !== to.meta.role) {
    // 简单处理：不同角色访问无权限路由时，跳回各自首页
    if (user.role === 'OWNER') return next('/owner/home')
    if (user.role === 'REPAIRMAN') return next('/repairman/orders')
    if (user.role === 'ADMIN') return next('/admin/dashboard')
  }

  next()
})

export default router

