import axios from 'axios'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
import router from '@/router'

// 创建 axios 实例
const request = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json; charset=utf-8'
  },
  responseType: 'json',
  responseEncoding: 'utf8'
})

// 请求拦截器
request.interceptors.request.use(
  (config) => {
    const userStore = useUserStore()
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`
    }
    return config
  },
  (error) => {
    console.error('Request error:', error)
    return Promise.reject(error)
  }
)

// 响应拦截器
request.interceptors.response.use(
  (response) => {
    const res = response.data
    
    // 业务错误处理（HTTP 200 但业务错误码不是 0）
    if (res.code !== 0) {
      const isLoginRequest = response.config?.url?.includes('/auth/login')
      
      // Token 过期或无效（非登录接口）
      if (res.code === 401) {
        if (!isLoginRequest) {
          ElMessage.error(res.message || '登录已过期，请重新登录')
          const userStore = useUserStore()
          userStore.logout()
          router.push('/login')
        } else {
          // 登录接口的 401 错误：如果 HTTP 状态码是 200，这里显示；如果是 401，由错误拦截器显示
          // 这样可以避免重复显示
          ElMessage.error(res.message || '用户名或密码错误')
        }
      } else {
        ElMessage.error(res.message || '请求失败')
      }
      
      return Promise.reject(new Error(res.message || 'Error'))
    }
    
    return res
  },
  (error) => {
    console.error('Response error:', error)
    
    // HTTP 错误处理
    const status = error.response?.status
    const isLoginRequest = error.config?.url?.includes('/auth/login')
    
    // 如果响应中有业务错误码，优先使用业务错误信息
    // 这样可以避免重复显示错误信息
    if (error.response?.data?.code !== undefined && error.response?.data?.code !== 0) {
      // 业务错误码已存在，说明后端返回了业务错误信息
      // 对于登录接口的 401 错误，这里显示一次即可
      // 成功拦截器不会被调用（因为 HTTP 状态码不是 2xx）
      const backendMessage = error.response.data.message || '请求失败'
      ElMessage.error(backendMessage)
      return Promise.reject(error)
    }
    
    // HTTP 错误处理（没有业务错误码的情况）
    let message = '网络错误，请稍后重试'
    
    if (status === 401) {
      if (isLoginRequest) {
        message = '用户名或密码错误'
      } else {
        message = '登录已过期，请重新登录'
        const userStore = useUserStore()
        userStore.logout()
        router.push('/login')
      }
    } else if (status === 403) {
      message = '没有权限访问'
    } else if (status === 404) {
      message = '请求的资源不存在'
    } else if (status === 500) {
      message = '服务器内部错误'
    }
    
    ElMessage.error(message)
    return Promise.reject(error)
  }
)

export default request
