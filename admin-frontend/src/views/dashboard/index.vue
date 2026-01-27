<template>
  <div class="page-container">
    <div class="page-header">
      <h1 class="page-title">仪表盘</h1>
      <p class="page-description">欢迎使用腾讯云函数管理后台</p>
    </div>
    
    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stat-row">
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <el-icon class="stat-icon" style="color: #409EFF"><User /></el-icon>
          <div class="stat-value">{{ stats.userCount }}</div>
          <div class="stat-label">用户总数</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <el-icon class="stat-icon" style="color: #67C23A"><Cpu /></el-icon>
          <div class="stat-value">{{ stats.functionCount }}</div>
          <div class="stat-label">云函数数量</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <el-icon class="stat-icon" style="color: #E6A23C"><DataLine /></el-icon>
          <div class="stat-value">{{ stats.todayInvokeCount }}</div>
          <div class="stat-label">今日调用次数</div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card">
          <el-icon class="stat-icon" style="color: #909399"><Document /></el-icon>
          <div class="stat-value">{{ stats.todayLogCount }}</div>
          <div class="stat-label">今日操作记录</div>
        </div>
      </el-col>
    </el-row>
    
    <!-- 最近操作日志 -->
    <div class="table-box">
      <div class="table-header">
        <span class="table-title">最近操作记录</span>
        <el-button type="primary" link @click="$router.push('/logs')">
          查看更多 <el-icon><ArrowRight /></el-icon>
        </el-button>
      </div>
      
      <el-table :data="recentLogs" v-loading="loading" stripe>
        <el-table-column prop="username" label="操作用户" width="120" />
        <el-table-column prop="module" label="模块" width="120" />
        <el-table-column prop="action" label="操作" width="100">
          <template #default="{ row }">
            <el-tag :type="getActionType(row.action)" size="small">
              {{ getActionLabel(row.action) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="description" label="描述" min-width="120" show-overflow-tooltip />
        <el-table-column prop="ip" label="IP地址" width="140" />
        <el-table-column prop="created_at" label="时间" width="180">
          <template #default="{ row }">
            {{ formatTime(row.created_at) }}
          </template>
        </el-table-column>
      </el-table>
    </div>
    
    <!-- 快捷操作 -->
    <div class="page-card quick-action-card">
      <h3 style="margin-bottom: 16px; font-size: 16px;">快捷操作</h3>
      <el-row :gutter="16" class="quick-action-row">
        <el-col :xs="24" :sm="12" :md="8" :lg="8" :xl="8">
          <el-button 
            type="primary" 
            class="quick-action-btn"
            @click="$router.push('/functions')"
          >
            <el-icon><Cpu /></el-icon>
            管理云函数
          </el-button>
        </el-col>
        <el-col :xs="24" :sm="12" :md="8" :lg="8" :xl="8">
          <el-button 
            type="success" 
            class="quick-action-btn"
            @click="$router.push('/users')"
          >
            <el-icon><User /></el-icon>
            管理用户
          </el-button>
        </el-col>
        <el-col :xs="24" :sm="12" :md="8" :lg="8" :xl="8">
          <el-button 
            type="info" 
            class="quick-action-btn"
            @click="$router.push('/logs')"
          >
            <el-icon><Document /></el-icon>
            查看日志
          </el-button>
        </el-col>
      </el-row>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { getDashboardStats, getRecentLogs } from '@/api/dashboard'
import dayjs from 'dayjs'

const loading = ref(false)

const stats = reactive({
  userCount: 0,
  functionCount: 0,
  todayInvokeCount: 0,
  todayLogCount: 0
})

const recentLogs = ref([])

// 获取统计数据
const fetchStats = async () => {
  try {
    const res = await getDashboardStats()
    Object.assign(stats, res.data)
  } catch (e) {
    console.error('Failed to fetch stats:', e)
  }
}

// 获取最近日志
const fetchRecentLogs = async () => {
  loading.value = true
  try {
    const res = await getRecentLogs()
    recentLogs.value = res.data || []
  } catch (e) {
    console.error('Failed to fetch recent logs:', e)
  } finally {
    loading.value = false
  }
}

// 格式化时间
const formatTime = (time) => {
  return dayjs(time).format('YYYY-MM-DD HH:mm:ss')
}

// 操作类型标签
const getActionType = (action) => {
  const typeMap = {
    CREATE: 'success',
    UPDATE: 'warning',
    DELETE: 'danger',
    LOGIN: 'primary',
    LOGOUT: 'info',
    INVOKE: 'primary'
  }
  return typeMap[action] || 'info'
}

const getActionLabel = (action) => {
  const labelMap = {
    CREATE: '创建',
    UPDATE: '更新',
    DELETE: '删除',
    LOGIN: '登录',
    LOGOUT: '登出',
    INVOKE: '调用'
  }
  return labelMap[action] || action
}

onMounted(() => {
  fetchStats()
  fetchRecentLogs()
})
</script>

<style lang="scss" scoped>
.stat-row {
  margin-bottom: 16px;
  
  .el-col {
    margin-bottom: 16px;
  }
}

.quick-action-row {
  .el-col {
    margin-bottom: 16px;
    
    // 小屏幕及以上，最后一个按钮不需要底部间距
    @media (min-width: 768px) {
      &:last-child {
        margin-bottom: 0;
      }
    }
  }
}

.quick-action-card {
  margin-top: 24px;
}

.quick-action-btn {
  width: 100%;
  height: 60px;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  
  .el-icon {
    margin-right: 8px;
    font-size: 18px;
  }
  
  // 小屏幕适配
  @media (max-width: 767px) {
    height: 50px;
    font-size: 14px;
    
    .el-icon {
      font-size: 16px;
    }
  }
}
</style>
