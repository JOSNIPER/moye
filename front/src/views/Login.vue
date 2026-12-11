<template>
  <div class="login-page">
    <div class="login-card reveal">
      <div class="login-brand">
        <img :src="'/favicon.svg'" alt="墨页 Logo" class="brand-icon" />
        <h1>墨页 · 员工工作台</h1>
        <p>登录后可创作与维护自己的文档；访客无需登录即可阅读</p>
      </div>

      <el-form ref="formRef" :model="form" :rules="rules" class="login-form" @keyup.enter="handleLogin">
        <el-form-item prop="username">
          <el-input v-model="form.username" placeholder="员工账号" size="large" :prefix-icon="User" />
        </el-form-item>
        <el-form-item prop="password">
          <el-input v-model="form.password" type="password" placeholder="密码" size="large"
            :prefix-icon="Lock" show-password />
        </el-form-item>
        <el-button type="primary" size="large" class="login-btn" :loading="loading" @click="handleLogin">
          登 录
        </el-button>
      </el-form>

      <div class="login-tip">演示员工账号：zhangsan / 123456 、lisi / 123456</div>
      <div class="login-links">
        <a @click="$router.push('/workbench/docs')">先以访客身份浏览 →</a>
        <a @click="$router.push('/')">返回官网</a>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock } from '@element-plus/icons-vue'
import axios from 'axios'
import { setSession } from '@/composables/useAuth'
import { useReveal } from '@/composables/useReveal'

useReveal()
const route = useRoute()
const router = useRouter()
const formRef = ref()
const loading = ref(false)
const form = reactive({ username: '', password: '' })
const rules = {
  username: [{ required: true, message: '请输入员工账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
}

async function handleLogin() {
  try { await formRef.value.validate() } catch { return }
  loading.value = true
  try {
    const res = await axios.post('/springbootpkh49/users/login',
      new URLSearchParams({ username: form.username, password: form.password }), { timeout: 10000 })
      .then(r => r.data)
    if (res.code !== 0 || !res.token) { ElMessage.error(res.msg || '登录失败'); return }
    // 校验角色：前台只接受员工；管理员请走管理控制台
    const sess = await axios.get('/springbootpkh49/users/session', {
      headers: { Token: res.token }, timeout: 10000
    }).then(r => r.data)
    const role = sess.data?.role
    if (role !== '员工') {
      ElMessage.warning('管理员账号请在管理控制台（5173）登录，前台仅面向员工')
      return
    }
    setSession(res.token, { username: sess.data.username, role })
    ElMessage.success('登录成功，欢迎回来 ' + sess.data.username)
    router.replace(route.query.redirect || '/workbench')
  } catch (e) {
    ElMessage.error('登录失败：' + (e.message || '网络异常'))
  } finally { loading.value = false }
}
</script>

<style scoped>
.login-page {
  min-height: 100vh; display: flex; align-items: center; justify-content: center;
  background: var(--bg-page);
  background-image: radial-gradient(circle at 20% 20%, var(--mint) 0, transparent 45%),
    radial-gradient(circle at 80% 80%, var(--mint-2) 0, transparent 45%);
}
.login-card {
  width: 400px; max-width: calc(100vw - 40px);
  background: var(--bg-card); border: 1px solid var(--border); border-radius: 20px;
  padding: 40px 36px 28px; box-shadow: 0 24px 80px rgba(0, 60, 35, .10);
}
.login-brand { text-align: center; margin-bottom: 26px; }
.brand-icon { width: 44px; height: 44px; border-radius: 11px; }
.login-brand h1 { font-size: 21px; font-weight: 800; color: var(--ink); margin: 12px 0 6px; }
.login-brand p { font-size: 12px; color: var(--text-3); margin: 0; line-height: 1.7; }
.login-btn { width: 100%; border-radius: var(--radius-pill); font-weight: 700; letter-spacing: 4px; }
.login-tip {
  margin-top: 16px; font-size: 12px; color: var(--text-3); text-align: center;
  background: var(--bg-subtle); border-radius: 8px; padding: 8px 10px;
}
.login-links { display: flex; justify-content: space-between; margin-top: 14px; }
.login-links a { font-size: 12px; color: var(--brand); cursor: pointer; }
.login-links a:hover { text-decoration: underline; }
</style>