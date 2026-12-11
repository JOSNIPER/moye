import { ref } from 'vue'

// 前台登录态：员工账号（role=员工）。访客不登录，只读浏览与下载。
// 管理员账号不允许在前台登录（管理职责在管理控制台）。
function readUser() {
  try { return JSON.parse(localStorage.getItem('front_user') || 'null') } catch { return null }
}

export const currentUser = ref(readUser())

export function setSession(token, user) {
  localStorage.setItem('front_token', token)
  localStorage.setItem('front_user', JSON.stringify(user))
  currentUser.value = user
}

export function clearSession() {
  localStorage.removeItem('front_token')
  localStorage.removeItem('front_user')
  currentUser.value = null
}

export function goLogin(router, redirect) {
  router.push('/login?redirect=' + encodeURIComponent(redirect || '/workbench'))
}