<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">云函数管理</h1>
      <p class="page-description">管理您的腾讯云 SCF 云函数</p>
    </div>
    
    <!-- 搜索区域 -->
    <div class="search-box">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="函数名称">
          <el-input 
            v-model="searchForm.name" 
            placeholder="请输入函数名称"
            clearable
            style="width: 220px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="运行时">
          <el-select v-model="searchForm.runtime" placeholder="请选择" clearable style="width: 220px">
            <el-option
              v-for="item in runtimeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="请选择" clearable style="width: 220px">
            <el-option label="运行中" value="Active" />
            <el-option label="已停用" value="Inactive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 表格区域 -->
    <div class="table-box">
      <div class="table-header">
        <span class="table-title">函数列表</span>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新建函数
        </el-button>
      </div>
      
      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="name" label="函数名称" min-width="120" />
        <el-table-column prop="runtime" label="运行时" min-width="100" />
        <el-table-column prop="handler" label="入口函数" min-width="140" />
        <el-table-column prop="region" label="地域" min-width="80">
          <template #default="{ row }">
            {{ getRegionLabel(row.region) }}
          </template>
        </el-table-column>
        <el-table-column prop="timeout" label="超时(s)" min-width="80" align="center" />
        <el-table-column prop="memory_size" label="内存(MB)" min-width="90" align="center" />
        <el-table-column prop="status" label="状态" min-width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'Active' ? 'success' : 'danger'" size="small">
              {{ row.status === 'Active' ? '运行中' : '已停用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="creator_name" label="创建人" min-width="80" />
        <el-table-column label="操作" min-width="180">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button type="primary" link size="small" @click="handleInvoke(row)">
                调用
              </el-button>
              <el-button type="primary" link size="small" @click="handleLogs(row)">
                日志
              </el-button>
              <el-button type="primary" link size="small" @click="handleEdit(row)">
                编辑
              </el-button>
              <el-button type="danger" link size="small" @click="handleDelete(row)">
                删除
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-box">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
    
    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="isEdit ? '编辑云函数' : '新建云函数'"
      width="600px"
      :close-on-click-modal="false"
      :lock-scroll="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        class="dialog-form"
      >
        <el-form-item label="函数名称" prop="name">
          <el-input 
            v-model="formData.name" 
            placeholder="请输入函数名称"
            :disabled="isEdit"
          />
        </el-form-item>
        <el-form-item label="函数描述" prop="description">
          <el-input 
            v-model="formData.description" 
            type="textarea"
            :rows="3"
            placeholder="请输入函数描述"
          />
        </el-form-item>
        <el-form-item label="运行时" prop="runtime">
          <el-select v-model="formData.runtime" placeholder="请选择运行时" style="width: 100%">
            <el-option
              v-for="item in runtimeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="入口函数" prop="handler">
          <el-input v-model="formData.handler" placeholder="如: index.main_handler" />
        </el-form-item>
        <el-form-item label="地域" prop="region">
          <el-select v-model="formData.region" placeholder="请选择地域" style="width: 100%">
            <el-option
              v-for="item in regionOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="超时时间" prop="timeout">
              <el-input-number 
                v-model="formData.timeout" 
                :min="1" 
                :max="900" 
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="内存大小" prop="memorySize">
              <el-select v-model="formData.memorySize" style="width: 100%">
                <el-option :value="64" label="64 MB" />
                <el-option :value="128" label="128 MB" />
                <el-option :value="256" label="256 MB" />
                <el-option :value="512" label="512 MB" />
                <el-option :value="1024" label="1024 MB" />
                <el-option :value="2048" label="2048 MB" />
                <el-option :value="3072" label="3072 MB" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-form-item v-if="isEdit" label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio value="Active">运行中</el-radio>
            <el-radio value="Inactive">已停用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="handleCancel">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">
          确定
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 调用函数弹窗 -->
    <el-dialog
      v-model="invokeDialogVisible"
      title="调用云函数"
      width="700px"
      :close-on-click-modal="false"
      :lock-scroll="false"
    >
      <div class="invoke-dialog">
        <el-alert 
          :title="`正在调用函数: ${invokeFunc?.name}`" 
          type="info" 
          :closable="false"
          style="margin-bottom: 16px"
        />
        
        <el-form label-width="80px">
          <el-form-item label="请求参数">
            <el-input
              v-model="invokePayload"
              type="textarea"
              :rows="6"
              placeholder='请输入 JSON 格式的请求参数，如: {"key": "value"}'
            />
          </el-form-item>
        </el-form>
        
        <div v-if="invokeResult" class="invoke-result">
          <h4>调用结果</h4>
          <el-descriptions :column="2" border size="small">
            <el-descriptions-item label="请求ID">{{ invokeResult.requestId }}</el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag type="success" size="small">成功</el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="执行时长">{{ invokeResult.duration }} ms</el-descriptions-item>
            <el-descriptions-item label="计费时长">{{ invokeResult.billDuration }} ms</el-descriptions-item>
            <el-descriptions-item label="内存使用">{{ Math.round(invokeResult.memUsage) }} MB</el-descriptions-item>
          </el-descriptions>
          <div class="result-body">
            <h5>返回内容</h5>
            <pre>{{ invokeResult.result }}</pre>
          </div>
        </div>
      </div>
      <template #footer>
        <el-button @click="invokeDialogVisible = false">关闭</el-button>
        <el-button type="primary" :loading="invoking" @click="doInvoke">
          <el-icon><CaretRight /></el-icon> 执行调用
        </el-button>
      </template>
    </el-dialog>
    
    <!-- 调用日志抽屉 -->
    <el-drawer
      v-model="logsDrawerVisible"
      :title="`调用日志 - ${logsFunc?.name || ''}`"
      size="700px"
    >
      <el-table :data="invokeLogs" v-loading="logsLoading" stripe>
        <el-table-column prop="request_id" label="请求ID" min-width="180" show-overflow-tooltip />
        <el-table-column prop="duration" label="时长(ms)" min-width="90" align="center" />
        <el-table-column prop="mem_usage" label="内存(MB)" min-width="90" align="center" />
        <el-table-column prop="status" label="状态" min-width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.status === 'success' ? 'success' : 'danger'" size="small">
              {{ row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="invoked_by_name" label="调用人" min-width="90" />
        <el-table-column prop="created_at" label="时间" min-width="150">
          <template #default="{ row }">
            {{ formatTime(row.created_at) }}
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-box" style="padding: 16px 0;">
        <el-pagination
          v-model:current-page="logsPagination.page"
          v-model:page-size="logsPagination.pageSize"
          :total="logsPagination.total"
          layout="total, prev, pager, next"
          @current-change="fetchInvokeLogs"
        />
      </div>
    </el-drawer>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { 
  getFunctionList, 
  createFunction, 
  updateFunction, 
  deleteFunction,
  invokeFunction,
  getFunctionLogs
} from '@/api/function'
import dayjs from 'dayjs'

// 运行时选项
const runtimeOptions = [
  { value: 'Nodejs16.13', label: 'Node.js 16.13' },
  { value: 'Nodejs18.15', label: 'Node.js 18.15' },
  { value: 'Python3.9', label: 'Python 3.9' },
  { value: 'Python3.10', label: 'Python 3.10' },
  { value: 'Go1.x', label: 'Go 1.x' },
  { value: 'Java11', label: 'Java 11' }
]

// 地域选项
const regionOptions = [
  { value: 'ap-guangzhou', label: '广州' },
  { value: 'ap-shanghai', label: '上海' },
  { value: 'ap-beijing', label: '北京' },
  { value: 'ap-chengdu', label: '成都' },
  { value: 'ap-hongkong', label: '香港' }
]

const getRegionLabel = (region) => {
  return regionOptions.find(r => r.value === region)?.label || region
}

// 表格数据
const loading = ref(false)
const tableData = ref([])
const searchForm = reactive({
  name: '',
  runtime: '',
  status: ''
})
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 弹窗相关
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref(null)
const editId = ref(null)

const formData = reactive({
  name: '',
  description: '',
  runtime: 'Nodejs16.13',
  handler: 'index.main_handler',
  region: 'ap-guangzhou',
  timeout: 30,
  memorySize: 128,
  status: 'Active'
})

const formRules = {
  name: [
    { required: true, message: '请输入函数名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在2-100个字符', trigger: 'blur' }
  ],
  runtime: [{ required: true, message: '请选择运行时', trigger: 'change' }],
  handler: [{ required: true, message: '请输入入口函数', trigger: 'blur' }],
  region: [{ required: true, message: '请选择地域', trigger: 'change' }]
}

// 调用相关
const invokeDialogVisible = ref(false)
const invokeFunc = ref(null)
const invokePayload = ref('{}')
const invokeResult = ref(null)
const invoking = ref(false)

// 日志相关
const logsDrawerVisible = ref(false)
const logsFunc = ref(null)
const invokeLogs = ref([])
const logsLoading = ref(false)
const logsPagination = reactive({
  page: 1,
  pageSize: 20,
  total: 0
})

// 获取函数列表
const fetchData = async () => {
  loading.value = true
  try {
    const res = await getFunctionList({
      page: pagination.page,
      pageSize: pagination.pageSize,
      ...searchForm
    })
    tableData.value = res.data.list || []
    pagination.total = res.data.total || 0
  } catch (e) {
    console.error('Failed to fetch functions:', e)
  } finally {
    loading.value = false
  }
}

// 搜索
const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

// 重置
const handleReset = () => {
  Object.assign(searchForm, { name: '', runtime: '', status: '' })
  handleSearch()
}

// 分页
const handleSizeChange = (size) => {
  pagination.pageSize = size
  pagination.page = 1
  fetchData()
}

const handleCurrentChange = (page) => {
  pagination.page = page
  fetchData()
}

// 新增
const handleAdd = () => {
  isEdit.value = false
  editId.value = null
  Object.assign(formData, {
    name: '',
    description: '',
    runtime: 'Nodejs16.13',
    handler: 'index.main_handler',
    region: 'ap-guangzhou',
    timeout: 30,
    memorySize: 128,
    status: 'Active'
  })
  dialogVisible.value = true
  // 清除表单验证状态
  nextTick(() => {
    if (formRef.value) {
      formRef.value.clearValidate()
    }
  })
}

// 编辑
const handleEdit = (row) => {
  isEdit.value = true
  editId.value = row.id
  Object.assign(formData, {
    name: row.name,
    description: row.description || '',
    runtime: row.runtime,
    handler: row.handler,
    region: row.region,
    timeout: row.timeout,
    memorySize: row.memory_size,
    status: row.status
  })
  dialogVisible.value = true
  // 清除表单验证状态
  nextTick(() => {
    if (formRef.value) {
      formRef.value.clearValidate()
    }
  })
}

// 对话框关闭时清除表单验证状态
const handleDialogClose = () => {
  if (formRef.value) {
    formRef.value.clearValidate()
  }
}

// 取消按钮
const handleCancel = () => {
  dialogVisible.value = false
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
  } catch (e) {
    return
  }
  
  submitting.value = true
  try {
    if (isEdit.value) {
      await updateFunction(editId.value, formData)
      ElMessage.success('更新成功')
    } else {
      await createFunction(formData)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (e) {
    // 错误已处理
  } finally {
    submitting.value = false
  }
}

// 删除
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要删除云函数 "${row.name}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteFunction(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (e) {
    // 取消或错误
  }
}

// 调用函数
const handleInvoke = (row) => {
  invokeFunc.value = row
  invokePayload.value = '{}'
  invokeResult.value = null
  invokeDialogVisible.value = true
}

const doInvoke = async () => {
  let payload = {}
  try {
    payload = JSON.parse(invokePayload.value)
  } catch (e) {
    ElMessage.error('请输入有效的 JSON 格式')
    return
  }
  
  invoking.value = true
  try {
    const res = await invokeFunction(invokeFunc.value.id, payload)
    invokeResult.value = res.data
    ElMessage.success('调用成功')
  } catch (e) {
    // 错误已处理
  } finally {
    invoking.value = false
  }
}

// 查看日志
const handleLogs = (row) => {
  logsFunc.value = row
  logsPagination.page = 1
  invokeLogs.value = []
  logsDrawerVisible.value = true
  fetchInvokeLogs()
}

const fetchInvokeLogs = async () => {
  logsLoading.value = true
  try {
    const res = await getFunctionLogs(logsFunc.value.id, {
      page: logsPagination.page,
      pageSize: logsPagination.pageSize
    })
    invokeLogs.value = res.data.list || []
    logsPagination.total = res.data.total || 0
  } catch (e) {
    console.error('Failed to fetch logs:', e)
  } finally {
    logsLoading.value = false
  }
}

// 格式化时间
const formatTime = (time) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

onMounted(() => {
  fetchData()
})
</script>

<style lang="scss" scoped>
.search-box {
  :deep(.el-form-item) {
    margin-bottom: 16px;
    margin-right: 16px;
    
    // 小屏幕时占满整行
    @media (max-width: 768px) {
      margin-right: 0;
      width: 100%;
    }
    
    // 最后一个表单项不需要底部间距
    &:last-child {
      margin-bottom: 0;
    }
  }
  
  // 确保表单在换行时也有合适的间距
  :deep(.el-form) {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-start;
    justify-content: flex-start; // 确保内容左对齐
    
    @media (max-width: 768px) {
      flex-direction: column;
    }
  }
}

.invoke-dialog {
  .invoke-result {
    margin-top: 16px;
    padding-top: 16px;
    border-top: 1px solid #EBEEF5;
    
    h4 {
      margin: 0 0 12px 0;
      font-size: 14px;
      color: #303133;
    }
    
    .result-body {
      margin-top: 16px;
      
      h5 {
        margin: 0 0 8px 0;
        font-size: 13px;
        color: #606266;
      }
      
      pre {
        background: #F5F7FA;
        border-radius: 4px;
        padding: 12px;
        font-size: 12px;
        line-height: 1.6;
        overflow: auto;
        max-height: 200px;
      }
    }
  }
}
</style>
