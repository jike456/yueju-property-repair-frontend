<script setup>
import { reactive, ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { fetchOrderDetail, acceptOrder, startOrder, completeOrder } from '../../api/orders'
import { uploadFile } from '../../api/upload'
import { deleteFileByUrl } from '../../api/files'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const orderId = route.params.id

const order = reactive({
  id: '',
  title: '',
  faultTypeName: '',
  description: '',
  ownerName: '',
  ownerMobile: '',
  addressDetail: '',
  status: 0,
  statusText: ''
})

const finishDialogVisible = ref(false)
const finishForm = reactive({
  remark: '',
  materials: '',
  images: []
})
const fileList = ref([])

const statusMap = {
  0: '待派单',
  1: '待处理',
  2: '处理中',
  3: '待确认',
  4: '已完成',
  5: '已取消',
  6: '已拒绝'
}

const loadDetail = async () => {
  const data = await fetchOrderDetail(orderId)

  const ownerName =
    data.ownerName ||
    data.ownerRealName ||
    data.owner?.realName ||
    data.owner?.name ||
    ''

  const ownerMobile =
    data.ownerMobile ||
    data.ownerPhone ||
    data.owner?.phone ||
    data.owner?.mobile ||
    ''

  Object.assign(order, {
    id: data.id,
    title: data.title,
    faultTypeName: data.faultTypeName,
    description: data.description,
    ownerName,
    ownerMobile,
    addressDetail: data.addressDetail,
    status: data.status,
    statusText: data.statusText || statusMap[data.status]
  })
}

onMounted(loadDetail)

const handleAccept = async () => {
  await acceptOrder(orderId)
  ElMessage.success('接单成功')
  await loadDetail()
}

const handleStart = async () => {
  await startOrder(orderId)
  ElMessage.success('开始维修')
  await loadDetail()
}

const handleFinishOpen = () => {
  finishDialogVisible.value = true
}

const handleUpload = async (options) => {
  const { file, onSuccess, onError } = options
  const formData = new FormData()
  formData.append('file', file)
  try {
    const res = await uploadFile(formData)
    finishForm.images.push(res.url)
    onSuccess(res, file)
  } catch (e) {
    onError(e)
  }
}

const handleRemove = async (file, list) => {
  const url = file.response?.url || file.url
  finishForm.images = finishForm.images.filter((u) => u !== url)
  fileList.value = list
  if (!url) return
  try {
    await deleteFileByUrl(url)
  } catch (e) {
    // 删除失败也不阻塞用户流程
  }
}

const handleFinishConfirm = async () => {
  await completeOrder(orderId, {
    processNote: finishForm.remark,
    processImages: finishForm.images,
    materialUsed: finishForm.materials
  })
  ElMessage.success('已完成维修')
  finishDialogVisible.value = false
  await loadDetail()
  router.push('/repairman/orders')
}
</script>

<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>工单详情 - {{ orderId }}</span>
      </div>
    </template>
    <el-descriptions title="基础信息" :column="2" border>
      <el-descriptions-item label="工单编号">{{ order.id }}</el-descriptions-item>
      <el-descriptions-item label="标题">{{ order.title }}</el-descriptions-item>
      <el-descriptions-item label="故障类型">{{ order.faultTypeName }}</el-descriptions-item>
      <el-descriptions-item label="状态">{{ order.statusText }}</el-descriptions-item>
      <el-descriptions-item label="地址">{{ order.addressDetail }}</el-descriptions-item>
      <el-descriptions-item label="报修描述" :span="2">
        {{ order.description }}
      </el-descriptions-item>
    </el-descriptions>

    <el-card class="sub-card" shadow="never">
      <template #header>
        <div class="sub-header">
          <span>业主信息</span>
        </div>
      </template>
      <el-descriptions :column="2">
        <el-descriptions-item label="姓名">{{ order.ownerName }}</el-descriptions-item>
        <el-descriptions-item label="电话">{{ order.ownerMobile }}</el-descriptions-item>
        <el-descriptions-item label="地址" :span="2">{{ order.addressDetail }}</el-descriptions-item>
      </el-descriptions>
    </el-card>

    <el-card class="sub-card" shadow="never">
      <template #header>
        <div class="sub-header">
          <span>操作</span>
        </div>
      </template>
      <el-space>
        <el-button
          v-if="order.status === 1"
          type="success"
          @click="handleAccept"
        >
          接单
        </el-button>
        <el-button
          v-if="order.status === 1 || order.status === 2"
          type="warning"
          @click="handleStart"
        >
          开始维修
        </el-button>
        <el-button
          v-if="order.status === 2"
          type="primary"
          @click="handleFinishOpen"
        >
          完成维修
        </el-button>
      </el-space>
    </el-card>

    <el-dialog
      v-model="finishDialogVisible"
      title="完成维修"
      width="520px"
    >
      <el-form :model="finishForm" label-width="90px">
        <el-form-item label="处理备注">
          <el-input
            v-model="finishForm.remark"
            type="textarea"
            :rows="4"
            placeholder="请输入处理过程和结果"
          />
        </el-form-item>
        <el-form-item label="处理图片">
          <el-upload
            :http-request="handleUpload"
            :file-list="fileList"
            :on-remove="handleRemove"
            accept=".jpg,.jpeg,.png,.gif,.webp"
            list-type="picture-card"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="使用材料">
          <el-input
            v-model="finishForm.materials"
            type="textarea"
            :rows="2"
            placeholder="如：电梯门锁组件 1 个"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="finishDialogVisible = false">取 消</el-button>
        <el-button type="primary" @click="handleFinishConfirm">确 定</el-button>
      </template>
    </el-dialog>
  </el-card>
</template>

<style scoped>
.sub-card {
  margin-top: 16px;
}

.sub-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>

