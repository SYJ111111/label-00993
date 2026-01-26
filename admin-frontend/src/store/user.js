import { defineStore } from 'pinia'
import { login as loginApi, logout as logoutApi, getUserInfo as getUserInfoApi } from '@/api/auth'

export const useUserStore = defineStore('user', {
  state: () => {
    let userInfo = null;
    try {
      const stored = localStorage.getItem('userInfo');
      if (stored && stored !== 'null') {
        userInfo = JSON.parse(stored);
      }
    } catch (e) {
      console.error('Failed to parse userInfo from localStorage:', e);
      localStorage.removeItem('userInfo');
    }
    
    return {
      token: localStorage.getItem('token') || '',
      userInfo
    };
  },
  
  getters: {
    isLoggedIn: (state) => !!state.token,
    username: (state) => state.userInfo?.username || '',
    nickname: (state) => {
      const nickname = state.userInfo?.nickname || state.userInfo?.username || '';
      // 检测是否是乱码（简单检测：如果包含乱码字符，尝试重新获取）
      if (nickname && /[\uFFFD\u0000-\u001F]/.test(nickname)) {
        console.warn('Detected corrupted nickname, clearing cache');
        localStorage.removeItem('userInfo');
        return state.userInfo?.username || '';
      }
      return nickname;
    }
  },
  
  actions: {
    /**
     * 用户登录
     */
    async login(username, password) {
      const res = await loginApi({ username, password })
      
      this.token = res.data.token
      this.userInfo = res.data.user
      
      // 确保正确存储用户信息
      localStorage.setItem('token', res.data.token)
      try {
        localStorage.setItem('userInfo', JSON.stringify(res.data.user))
      } catch (e) {
        console.error('Failed to save userInfo to localStorage:', e)
      }
      
      return res
    },
    
    /**
     * 获取用户信息
     */
    async fetchUserInfo() {
      const res = await getUserInfoApi()
      this.userInfo = res.data
      localStorage.setItem('userInfo', JSON.stringify(res.data))
      return res.data
    },
    
    /**
     * 用户登出
     */
    async logout() {
      try {
        await logoutApi()
      } catch (e) {
        // 忽略登出错误
      }
      
      this.token = ''
      this.userInfo = null
      
      localStorage.removeItem('token')
      localStorage.removeItem('userInfo')
    }
  }
})
