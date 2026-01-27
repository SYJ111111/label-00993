<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">用户管理</h1>
      <p class="page-description">管理系统用户账号</p>
    </div>
    
    <!-- 搜索区域 -->
    <div class="search-box">
      <el-form :inline="true" :model="searchForm">
        <el-form-item label="用户名">
          <el-input 
            v-model="searchForm.username" 
            placeholder="请输入用户名"
            clearable
            @keyup.enter="handleSearch"
            style="width: 220px"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select 
            v-model="searchForm.status" 
            placeholder="全部状态" 
            clearable
            style="width: 220px"
          >
            <el-option label="启用" :value="1">
              <span style="display: flex; align-items: center;">
                <el-icon style="margin-right: 4px; color: #67C23A;"><CircleCheck /></el-icon>
                启用
              </span>
            </el-option>
            <el-option label="禁用" :value="0">
              <span style="display: flex; align-items: center;">
                <el-icon style="margin-right: 4px; color: #F56C6C;"><CircleClose /></el-icon>
                禁用
              </span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch" :loading="loading">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset" :disabled="loading">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>
    
    <!-- 表格区域 -->
    <div class="table-box">
      <div class="table-header">
        <div class="table-title-wrapper">
          <span class="table-title">用户列表</span>
          <el-tag type="info" size="small" v-if="pagination.total > 0">
            共 {{ pagination.total }} 条
          </el-tag>
        </div>
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon> 新增用户
        </el-button>
      </div>
      
      <el-table 
        :data="tableData" 
        v-loading="loading" 
        stripe
        empty-text="暂无用户数据"
      >
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" width="150" />
        <el-table-column prop="nickname" label="昵称" width="150" />
        <el-table-column prop="email" label="邮箱" min-width="200" />
        <el-table-column prop="status" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              :loading="row.statusChanging"
              @change="handleStatusChange(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="created_at" label="创建时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.created_at) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button 
                type="primary" 
                link 
                size="small" 
                @click="handleEdit(row)"
              >
                <el-icon><Edit /></el-icon> 编辑
              </el-button>
              <el-button 
                type="danger" 
                link 
                size="small" 
                @click="handleDelete(row)"
              >
                <el-icon><Delete /></el-icon> 删除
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
      :title="isEdit ? '编辑用户' : '新增用户'"
      width="520px"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="80px"
        class="dialog-form"
        @submit.prevent="handleSubmit"
      >
        <el-form-item label="用户名" prop="username">
          <el-input 
            v-model="formData.username" 
            placeholder="请输入用户名（2-50个字符）"
            :disabled="isEdit"
            clearable
            maxlength="50"
            show-word-limit
          />
          <div v-if="isEdit" class="form-tip">用户名创建后不可修改</div>
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input 
            v-model="formData.password" 
            type="password"
            :placeholder="isEdit ? '不修改请留空，留空则不更新密码' : '请输入密码（6-50个字符）'"
            show-password
            clearable
            maxlength="50"
            show-word-limit
          />
          <div v-if="isEdit" class="form-tip">留空则不修改密码</div>
        </el-form-item>
        <el-form-item label="昵称" prop="nickname">
          <el-input 
            v-model="formData.nickname" 
            placeholder="请输入昵称（不填则使用用户名）"
            clearable
            maxlength="100"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input 
            v-model="formData.email" 
            placeholder="请输入邮箱地址（可选）"
            clearable
            maxlength="100"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :value="1">
              <el-icon><CircleCheck /></el-icon>
              启用
            </el-radio>
            <el-radio :value="0">
              <el-icon><CircleClose /></el-icon>
              禁用
            </el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="handleCancel" :disabled="submitting">
            <el-icon><Close /></el-icon> 取消
          </el-button>
          <el-button type="primary" :loading="submitting" @click="handleSubmit">
            <el-icon v-if="!submitting"><Check /></el-icon>
            {{ submitting ? (isEdit ? '更新中...' : '创建中...') : (isEdit ? '更新' : '创建') }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getUserList, createUser, updateUser, deleteUser } from '@/api/user'
import dayjs from 'dayjs'

// 表格数据
const loading = ref(false)
const tableData = ref([])
const searchForm = reactive({
  username: '',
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
  username: '',
  password: '',
  nickname: '',
  email: '',
  status: 1
})

// 表单验证规则
const formRules = computed(() => ({
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 2, max: 50, message: '用户名长度在2-50个字符', trigger: 'blur' },
    { pattern: /^[a-zA-Z0-9_]+$/, message: '用户名只能包含字母、数字和下划线', trigger: 'blur' }
  ],
  password: isEdit.value ? [
    // 编辑模式：密码可选，但如果填写了则需要符合规则
    { 
      validator: (rule, value, callback) => {
        if (!value || value.trim() === '') {
          // 编辑模式下密码可以为空
          callback()
        } else {
          if (value.length < 6 || value.length > 50) {
            callback(new Error('密码长度在6-50个字符'))
          } else if (!/^(?=.*[a-zA-Z])(?=.*\d)/.test(value)) {
            callback(new Error('密码必须包含字母和数字'))
          } else {
            callback()
          }
        }
      }, 
      trigger: 'blur' 
    }
  ] : [
    // 新增模式：密码必填
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 50, message: '密码长度在6-50个字符', trigger: 'blur' },
    { 
      validator: (rule, value, callback) => {
        if (!/^(?=.*[a-zA-Z])(?=.*\d)/.test(value)) {
          callback(new Error('密码必须包含字母和数字'))
        } else {
          callback()
        }
      }, 
      trigger: 'blur' 
    }
  ],
  nickname: [
    { max: 100, message: '昵称长度不能超过100个字符', trigger: 'blur' }
  ],
  email: [
    { 
      validator: (rule, value, callback) => {
        if (!value || value.trim() === '') {
          // 邮箱可选
          callback()
        } else {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
          if (!emailRegex.test(value)) {
            callback(new Error('请输入正确的邮箱格式'))
          } else {
            callback()
          }
        }
      }, 
      trigger: 'blur' 
    }
  ]
}))

// 获取用户列表
const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    
    // 只添加有效的搜索条件
    if (searchForm.username && searchForm.username.trim()) {
      params.username = searchForm.username.trim()
    }
    
    if (searchForm.status !== '' && searchForm.status !== null && searchForm.status !== undefined) {
      params.status = searchForm.status
    }
    
    const res = await getUserList(params)
    tableData.value = (res.data.list || []).map(user => ({
      ...user,
      statusChanging: false // 添加状态切换loading标记
    }))
    pagination.total = res.data.total || 0
  } catch (e) {
    console.error('Failed to fetch users:', e)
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
  Object.assign(searchForm, { username: '', status: '' })
  pagination.page = 1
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
  // 重置表单
  if (formRef.value) {
    formRef.value.resetFields()
  }
  Object.assign(formData, {
    username: '',
    password: '',
    nickname: '',
    email: '',
    status: 1
  })
  dialogVisible.value = true
}

// 编辑
const handleEdit = (row) => {
  isEdit.value = true
  editId.value = row.id
  // 重置表单验证状态
  if (formRef.value) {
    formRef.value.clearValidate()
  }
  Object.assign(formData, {
    username: row.username,
    password: '',
    nickname: row.nickname || '',
    email: row.email || '',
    status: row.status
  })
  dialogVisible.value = true
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    // 验证表单（只验证非空字段）
    await formRef.value.validate()
  } catch (e) {
    ElMessage.warning('请检查表单输入')
    return
  }
  
  submitting.value = true
  try {
    if (isEdit.value) {
      // 编辑模式
      const updateData = { ...formData }
      
      // 编辑时，如果密码为空或只包含空格，则不更新密码
      if (!updateData.password || updateData.password.trim() === '') {
        delete updateData.password
      }
      
      // 用户名不可修改
      delete updateData.username
      
      // 如果没有需要更新的字段
      if (Object.keys(updateData).length === 0) {
        ElMessage.info('没有需要更新的内容')
        submitting.value = false
        return
      }
      
      await updateUser(editId.value, updateData)
      ElMessage.success('用户更新成功')
    } else {
      // 新增模式
      const createData = { ...formData }
      
      // 新增时，如果昵称为空，使用用户名作为昵称
      if (!createData.nickname || createData.nickname.trim() === '') {
        createData.nickname = createData.username
      }
      
      // 确保密码不为空（验证规则已保证，这里再次确认）
      if (!createData.password || createData.password.trim() === '') {
        ElMessage.warning('新增用户时必须设置密码')
        submitting.value = false
        return
      }
      
      await createUser(createData)
      ElMessage.success('用户创建成功')
    }
    
    dialogVisible.value = false
    // 刷新列表
    fetchData()
  } catch (e) {
    // 错误已在拦截器中处理
    console.error('Submit error:', e)
  } finally {
    submitting.value = false
  }
}

// 取消操作
const handleCancel = () => {
  dialogVisible.value = false
}

// 弹窗关闭时的处理
const handleDialogClose = () => {
  // 重置表单
  if (formRef.value) {
    formRef.value.resetFields()
    formRef.value.clearValidate()
  }
  // 重置表单数据
  Object.assign(formData, {
    username: '',
    password: '',
    nickname: '',
    email: '',
    status: 1
  })
  isEdit.value = false
  editId.value = null
}

// 状态切换
const handleStatusChange = async (row) => {
  const oldStatus = row.status === 1 ? 0 : 1
  row.statusChanging = true
  
  try {
    await updateUser(row.id, { status: row.status })
    ElMessage.success(row.status === 1 ? '用户已启用' : '用户已禁用')
  } catch (e) {
    // 恢复原状态
    row.status = oldStatus
  } finally {
    row.statusChanging = false
  }
}

// 删除
const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要删除用户 "${row.username}" 吗？`, '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteUser(row.id)
    ElMessage.success('删除成功')
    fetchData()
  } catch (e) {
    // 取消或错误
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
.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
  line-height: 1.4;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.table-title-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dialog-form {
  :deep(.el-form-item__label) {
    font-weight: 500;
  }
  
  :deep(.el-input__wrapper) {
    transition: all 0.3s;
    
    &:hover {
      box-shadow: 0 0 0 1px #409EFF inset;
    }
  }
  
  :deep(.el-radio) {
    margin-right: 24px;
    
    .el-icon {
      margin-right: 4px;
    }
  }
  
  :deep(.el-form-item) {
    margin-bottom: 22px;
  }
}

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
    
    @media (max-width: 768px) {
      flex-direction: column;
    }
  }
}
</style>
