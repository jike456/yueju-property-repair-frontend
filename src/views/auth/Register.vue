<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { registerUser } from '../../api/user'
import { ElMessage } from 'element-plus'

const router = useRouter()

const activeStep = ref(0)

const form = reactive({
  username: '',
  password: '',
  confirmPassword: '',
  realName: '',
  mobile: '',
  idCard: '',
  role: 'OWNER',
  // 业主
  buildingNo: '',
  unitNo: '',
  roomNo: '',
  area: '',
  moveInDate: '',
  // 维修工
  skillType: '',
  yearsOfWork: ''
})

const formRef = ref()

const nextStep = () => {
  if (activeStep.value === 0) {
    formRef.value?.validate((valid) => {
      if (!valid) return
      activeStep.value++
    })
  } else {
    activeStep.value++
  }
}

const prevStep = () => {
  activeStep.value--
}

const handleSubmit = async () => {
  const roleInt = form.role === 'OWNER' ? 1 : 2
  await registerUser({
    username: form.username,
    password: form.password,
    realName: form.realName,
    phone: form.mobile,
    role: roleInt,
    idCard: form.idCard,
    buildingNo: form.role === 'OWNER' ? form.buildingNo : undefined,
    unitNo: form.role === 'OWNER' ? form.unitNo : undefined,
    roomNo: form.role === 'OWNER' ? form.roomNo : undefined,
    area: form.role === 'OWNER' ? Number(form.area) || undefined : undefined,
    moveInDate: form.role === 'OWNER' ? form.moveInDate : undefined,
    skillType: form.role === 'REPAIRMAN' ? form.skillType : undefined,
    workYears: form.role === 'REPAIRMAN' ? Number(form.yearsOfWork) || undefined : undefined
  })
  ElMessage.success('注册成功，请登录')
  router.push('/login')
}
</script>

<template>
  <div class="register-page">
    <el-card class="register-card" shadow="hover">
      <h2 class="title">业主 / 维修工注册</h2>
      <el-steps :active="activeStep" finish-status="success" align-center>
        <el-step title="账号信息" />
        <el-step title="角色选择" />
        <el-step title="扩展信息" />
      </el-steps>

      <div class="steps-content">
        <el-form
          v-if="activeStep === 0"
          ref="formRef"
          :model="form"
          label-width="90px"
        >
          <el-form-item label="用户名" prop="username" required>
            <el-input v-model="form.username" placeholder="请输入用户名" />
          </el-form-item>
          <el-form-item label="密码" prop="password" required>
            <el-input
              v-model="form.password"
              type="password"
              show-password
              placeholder="请输入密码"
            />
          </el-form-item>
          <el-form-item label="确认密码" prop="confirmPassword" required>
            <el-input
              v-model="form.confirmPassword"
              type="password"
              show-password
              placeholder="请再次输入密码"
            />
          </el-form-item>
          <el-form-item label="真实姓名" prop="realName" required>
            <el-input v-model="form.realName" placeholder="请输入真实姓名" />
          </el-form-item>
          <el-form-item label="手机号" prop="mobile" required>
            <el-input v-model="form.mobile" placeholder="请输入手机号" />
          </el-form-item>
          <el-form-item label="身份证" prop="idCard">
            <el-input v-model="form.idCard" placeholder="请输入身份证号" />
          </el-form-item>
        </el-form>

        <div v-else-if="activeStep === 1" class="role-step">
          <el-radio-group v-model="form.role">
            <el-radio-button label="OWNER">业主</el-radio-button>
            <el-radio-button label="REPAIRMAN">维修工</el-radio-button>
          </el-radio-group>
          <p class="role-tip">
            选择不同角色，将在系统中看到不同的菜单和功能。
          </p>
        </div>

        <el-form
          v-else
          :model="form"
          label-width="90px"
        >
          <template v-if="form.role === 'OWNER'">
            <el-form-item label="楼栋号">
              <el-input v-model="form.buildingNo" placeholder="如：1号楼" />
            </el-form-item>
            <el-form-item label="单元号">
              <el-input v-model="form.unitNo" placeholder="如：2单元" />
            </el-form-item>
            <el-form-item label="房间号">
              <el-input v-model="form.roomNo" placeholder="如：302" />
            </el-form-item>
            <el-form-item label="面积">
              <el-input v-model="form.area" placeholder="如：120㎡" />
            </el-form-item>
            <el-form-item label="入住日期">
              <el-date-picker
                v-model="form.moveInDate"
                type="date"
                placeholder="选择日期"
                style="width: 100%"
              />
            </el-form-item>
          </template>

          <template v-else>
            <el-form-item label="技能类型">
              <el-select v-model="form.skillType" placeholder="请选择技能类型">
                <el-option label="水电维修" value="水电维修" />
                <el-option label="电梯维护" value="电梯维护" />
                <el-option label="弱电网络" value="弱电网络" />
              </el-select>
            </el-form-item>
            <el-form-item label="工作年限">
              <el-input v-model="form.yearsOfWork" placeholder="如：5" />
            </el-form-item>
          </template>
        </el-form>
      </div>

      <div class="steps-actions">
        <el-button v-if="activeStep > 0" @click="prevStep">上一步</el-button>
        <el-button
          v-if="activeStep < 2"
          type="primary"
          @click="nextStep"
        >
          下一步
        </el-button>
        <el-button
          v-else
          type="primary"
          @click="handleSubmit"
        >
          提交注册
        </el-button>
        <el-button text @click="router.push('/login')">
          返回登录
        </el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.register-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #f5f7fa;
}

.register-card {
  width: 720px;
  border-radius: 16px;
}

.title {
  text-align: center;
  margin-bottom: 16px;
}

.steps-content {
  margin-top: 24px;
}

.steps-actions {
  margin-top: 24px;
  text-align: right;
}

.role-step {
  text-align: center;
  margin-top: 32px;
}

.role-tip {
  margin-top: 16px;
  color: #909399;
}
</style>

