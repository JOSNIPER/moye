import axios from 'axios'
import { clearSession } from '@/composables/useAuth'

const BASE = '/springbootpkh49'

// 前台三角色：访客匿名只读（读接口后端已放开）；员工登录后创作自有文档；
// 管理员走管理控制台。不再静默登录任何账号。
const request = axios.create({ baseURL: BASE, timeout: 15000 })

request.interceptors.request.use((config) => {
  const token = localStorage.getItem('front_token')
  if (token) config.headers['Token'] = token
  return config
})

request.interceptors.response.use(
  (response) => {
    const res = response.data
    // 写接口 401：登录态失效 → 清会话去登录页（读接口对访客开放，不会走到这里）
    if (res && res.code === 401) {
      clearSession()
      if (!location.pathname.startsWith('/login')) {
        location.href = '/login?redirect=' + encodeURIComponent(location.pathname + location.search)
      }
    }
    return res
  },
  (error) => Promise.reject(error)
)

export default request