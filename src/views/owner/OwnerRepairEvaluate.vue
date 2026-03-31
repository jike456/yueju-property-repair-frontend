<script setup>
import { reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { submitEvaluation } from '../../api/orders'
import { uploadFile } from '../../api/upload'
import { deleteFileByUrl } from '../../api/files'
import { ElMessage } from 'element-plus'

const route = useRoute()
const router = useRouter()
const orderId = route.params.orderId

const formRef = ref()

const form = reactive({
  score: 5,
  content: '',
  images: [],
  anonymous: false
})

const fileList = ref([])

const handleUpload = async (options) => {
  const { file, onSuccess, onError } = options
  const formData = new FormData()
  formData.append('file', file)
  try {
    const res = await uploadFile(formData)
    form.images.push(res.url)
    onSuccess(res, file)
  } catch (e) {
    onError(e)
  }
}

const handleRemove = async (file, list) => {
  const url = file.response?.url || file.url
  form.images = form.images.filter((u) => u !== url)
  fileList.value = list
  if (!url) return
  try {
    await deleteFileByUrl(url)
  } catch (e) {
    // 忽略删除失败，保证用户可以继续提交评价
  }
}

const handleSubmit = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid) return
    await submitEvaluation(orderId, {
      score: form.score,
      content: form.content,
      images: form.images,
      anonymous: form.anonymous
    })
    ElMessage.success('评价提交成功')
    router.push(`/owner/repair/detail/${orderId}`)
  })
}
</script>

<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>提交评价 - 工单 {{ orderId }}</span>
      </div>
    </template>
    <el-form
      ref="formRef"
      :model="form"
      label-width="100px"
    >
      <el-form-item label="服务评分" required>
        <el-rate v-model="form.score" />
      </el-form-item>
      <el-form-item label="评价内容">
        <el-input
          v-model="form.content"
          type="textarea"
          :rows="4"
          placeholder="请对本次维修服务进行评价"
        />
      </el-form-item>
      <el-form-item label="评价图片">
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
      <el-form-item label="匿名评价">
        <el-switch v-model="form.anonymous" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSubmit">提交评价</el-button>
        <el-button @click="router.back()">取消</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

