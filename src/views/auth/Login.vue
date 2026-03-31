<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useUserStore } from '../../store/user'
import { login } from '../../api/user'
import { ElMessage } from 'element-plus'

const router = useRouter()
const userStore = useUserStore()

const loading = ref(false)

const form = reactive({
  account: '',
  password: ''
})

const rules = {
  account: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

const formRef = ref()

const handleLogin = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid) return
    loading.value = true
    try {
      const data = await login({
        account: form.account,
        password: form.password
      })
      // 后端 role：1-业主 2-维修工 3-管理员
      let roleText = 'OWNER'
      if (data.role === 2) roleText = 'REPAIRMAN'
      if (data.role === 3) roleText = 'ADMIN'

      userStore.setUser(data.token, {
        userId: data.userId,
        username: data.username,
        realName: data.realName,
        role: roleText,
        avatar: data.avatar
      })

      ElMessage.success('登录成功')

      if (roleText === 'OWNER') {
        router.push('/owner/home')
      } else if (roleText === 'REPAIRMAN') {
        router.push('/repairman/orders')
      } else if (roleText === 'ADMIN') {
        router.push('/admin/dashboard')
      }
    } finally {
      loading.value = false
    }
  })
}

const goRegister = () => {
  router.push('/register')
}
</script>

<template>
  <div class="login-page">
    <div class="bg" />
    <el-card class="login-card" shadow="hover">
      <h2 class="title">悦居物业报修系统</h2>
      <p class="subtitle">统一在线报修 · 高效物业服务</p>
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-position="top"
        class="login-form"
      >
        <el-form-item label="账号" prop="username">
          <el-input
            v-model="form.account"
            placeholder="请输入账号"
          />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input
            v-model="form.password"
            type="password"
            show-password
            placeholder="请输入密码"
          />
        </el-form-item>
        <el-form-item>
          <el-button
            type="primary"
            class="submit-btn"
            :loading="loading"
            @click="handleLogin"
          >
            登录
          </el-button>
        </el-form-item>
        <div class="register-hint">
          还没有账号？
          <el-link type="primary" @click="goRegister">
            业主 / 维修工注册
          </el-link>
        </div>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.login-page {
  position: relative;
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 30%, #ecf5ff 100%);
  overflow: hidden;
}

.bg {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(circle at 20% 20%, rgba(255, 255, 255, 0.4), transparent 60%),
    radial-gradient(circle at 80% 80%, rgba(255, 255, 255, 0.4), transparent 60%);
  opacity: 0.6;
}

.login-card {
  position: relative;
  width: 380px;
  padding: 24px 28px 32px;
  border-radius: 16px;
  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.18);
}

.title {
  text-align: center;
  margin-bottom: 4px;
}

.subtitle {
  text-align: center;
  margin-bottom: 24px;
  color: #909399;
  font-size: 13px;
}

.login-form {
  margin-top: 8px;
}

.submit-btn {
  width: 100%;
}

.register-hint {
  text-align: center;
  font-size: 13px;
  color: #909399;
}
</style>

