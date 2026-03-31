<script setup>
import { reactive, ref, onMounted } from 'vue'
import { fetchFaultTypeTree } from '../../api/faultTypes'
import { createOrder } from '../../api/orders'
import { uploadFile } from '../../api/upload'
import { deleteFileByUrl } from '../../api/files'
import { ElMessage } from 'element-plus'

const formRef = ref()

const form = reactive({
  faultType: [],
  title: '',
  description: '',
  images: [],
  appointmentTime: '',
  address: '',
  // 与接口文档保持一致：1-低 2-中 3-高 4-紧急
  priority: 2
})

const fileList = ref([])

const faultTypeOptions = ref([])

const rules = {
  faultType: [{ required: true, message: '请选择故障类型', trigger: 'change' }],
  title: [{ required: true, message: '请输入报修标题', trigger: 'blur' }],
  description: [{ required: true, message: '请输入故障描述', trigger: 'blur' }]
}

onMounted(async () => {
  const tree = await fetchFaultTypeTree()
  const mapTree = (nodes) =>
    (nodes || []).map((n) => ({
      value: n.id,
      label: n.typeName,
      children: mapTree(n.children)
    }))
  faultTypeOptions.value = mapTree(tree)
})

const getFaultTypeId = () => {
  if (!form.faultType || !form.faultType.length) return null
  return form.faultType[form.faultType.length - 1]
}

const handleUpload = async (options) => {
  const { file, onSuccess, onError } = options
  const formData = new FormData()
  formData.append('file', file)
  try {
    const res = await uploadFile(formData)
    // request 封装返回的是 data 字段，形如 { url: '...' }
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
    // 不阻塞用户继续操作：即使删除失败，仍保证前端表单与提交内容一致
  }
}

const handleSubmit = () => {
  formRef.value?.validate(async (valid) => {
    if (!valid) return
    const faultTypeId = getFaultTypeId()
    await createOrder({
      faultTypeId,
      title: form.title,
      description: form.description,
      images: form.images,
      appointmentTime: form.appointmentTime,
      addressDetail: form.address,
      priority: form.priority
    })
    ElMessage.success('报修提交成功')
  })
}
</script>

<template>
  <el-card>
    <template #header>
      <div class="card-header">
        <span>我要报修</span>
      </div>
    </template>
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="100px"
      label-position="left"
    >
      <el-form-item label="故障类型" prop="faultType">
        <el-cascader
          v-model="form.faultType"
          :options="faultTypeOptions"
          placeholder="请选择故障类型"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="报修标题" prop="title">
        <el-input v-model="form.title" placeholder="如：3号楼电梯无法运行" />
      </el-form-item>
      <el-form-item label="故障描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="4"
          placeholder="请详细描述故障现象、发生时间等信息"
        />
      </el-form-item>
      <el-form-item label="报修图片">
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
      <el-form-item label="预约时间" prop="appointmentTime">
        <el-date-picker
          v-model="form.appointmentTime"
          type="datetime"
          placeholder="请选择预约上门时间"
          style="width: 100%"
        />
      </el-form-item>
      <el-form-item label="详细地址">
        <el-input v-model="form.address" placeholder="如与系统地址不同可在此补充" />
      </el-form-item>
      <el-form-item label="优先级">
        <el-radio-group v-model="form.priority">
          <el-radio-button :label="1">低</el-radio-button>
          <el-radio-button :label="2">中</el-radio-button>
          <el-radio-button :label="3">高</el-radio-button>
          <el-radio-button :label="4">紧急</el-radio-button>
        </el-radio-group>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleSubmit">提交报修</el-button>
      </el-form-item>
    </el-form>
  </el-card>
</template>

*** End Patch"}]}} ***!
