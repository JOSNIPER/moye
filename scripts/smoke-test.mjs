// 墨页角色权限冒烟测试：访客匿名只读 / 员工创作自有文档 / 管理员治理
// 运行：node scripts/smoke-test.mjs   （需后端 8080 已启动、已执行 migration-role-v3.sql）
// 输出：docs/角色权限冒烟测试报告.md
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const BASE = 'http://localhost:8080/springbootpkh49'
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const results = []
const check = (name, pass, detail = '') => {
  results.push({ name, pass: !!pass, detail })
  console.log((pass ? 'PASS ' : 'FAIL ') + name + (detail ? '  [' + detail + ']' : ''))
}

async function call(method, p, { token, body, form } = {}) {
  const headers = {}
  if (token) headers.Token = token
  let payload
  if (form) { headers['Content-Type'] = 'application/x-www-form-urlencoded'; payload = new URLSearchParams(form) }
  else if (body !== undefined) { headers['Content-Type'] = 'application/json'; payload = JSON.stringify(body) }
  const res = await fetch(BASE + p, { method, headers, body: payload })
  return res.json()
}
const login = async (username, password) => {
  const r = await call('POST', '/users/login', { form: { username, password } })
  return r.code === 0 ? r.token : null
}
const today = new Date().toISOString().slice(0, 10)

// 1 访客匿名
let r = await call('GET', '/wendangxinxi/page?page=1&limit=1')
check('访客匿名可读文档列表', r.code === 0, 'code=' + r.code)
r = await call('GET', '/gonggaoxinxi/page?page=1&limit=1')
check('访客匿名可读公告', r.code === 0, 'code=' + r.code)
r = await call('POST', '/wendangxinxi/add', { body: { wendangmingcheng: 'x' } }).catch(() => null)
check('访客匿名写文档被拒(401)', r && r.code === 401, 'code=' + (r && r.code))
r = await call('POST', '/file/upload', { form: {} })
check('访客匿名上传被拒(401)', r && r.code === 401, 'code=' + (r && r.code))

// 2 登录与口令哈希
check('错误口令登录失败', (await login('zhangsan', 'wrong')) === null)
const emp = await login('zhangsan', '123456')
check('员工 zhangsan/123456 登录成功', !!emp)
const sess = await call('GET', '/users/session', { token: emp })
check('员工 session 角色=员工', sess.data?.role === '员工', sess.data?.role)
const admin = await login('admin', '123')
check('管理员 admin/123 登录成功', !!admin)

// 3 员工创作与归属
r = await call('POST', '/wendangxinxi/add', { token: emp, body: { wendangmingcheng: '冒烟-员工自建文档', leixing: '在线文档', neirong: '<p>v1</p>', neirongmd: ' ', fujian: '', faburiqi: today, wendangjieshao: '冒烟测试临时文档' } })
check('员工新建文档成功', r.code === 0, 'code=' + r.code)
let q = await call('GET', '/wendangxinxi/page?page=1&limit=1&wendangmingcheng=' + encodeURIComponent('冒烟-员工自建文档') + '&sidx=id&order=DESC')
const mine = q.data?.list?.[0]
check('新建文档归属=创建员工', mine && mine.zuozhe === 'zhangsan', 'zuozhe=' + (mine && mine.zuozhe))
const detail = await call('GET', '/wendangxinxi/detail/' + mine.id)
r = await call('POST', '/wendangxinxi/update', { token: emp, body: { ...detail.data, neirong: '<p>v2</p>' } })
check('员工修改自有文档成功', r.code === 0, 'code=' + r.code)
r = await call('POST', '/wendanglishi/save', { token: emp, body: { wendangid: mine.id, wendangmingcheng: mine.wendangmingcheng, leixing: '在线文档', neirong: '<p>v2</p>', neirongmd: ' ', xiangmu: '', beizhu: '冒烟保存' } })
check('员工写历史快照成功', r.code === 0, 'code=' + r.code)
q = await call('GET', '/wendanglishi/page?wendangid=' + mine.id + '&page=1&limit=1')
check('快照编辑人由服务端记名=员工', q.data?.list?.[0]?.bianjiren === 'zhangsan', q.data?.list?.[0]?.bianjiren)

// 4 员工越权被拒
r = await call('POST', '/wendangxinxi/update', { token: emp, body: { id: 1, wendangjieshao: '越权改他人文档' } })
check('员工改他人文档被拒(403)', r.code === 403, 'code=' + r.code)
r = await call('POST', '/wendangxinxi/delete', { token: emp, body: [1] })
check('员工删他人文档被拒(403)', r.code === 403, 'code=' + r.code)
r = await call('GET', '/users/page?page=1&limit=1', { token: emp })
check('员工查账号列表被拒(403)', r.code === 403, 'code=' + r.code)
r = await call('POST', '/gonggaoxinxi/save', { token: emp, body: { gonggaomingcheng: '越权公告', neirong: '<p>x</p>' } })
check('员工发公告被拒(403)', r.code === 403, 'code=' + r.code)
r = await call('POST', '/wendanglishi/delete', { token: emp, body: [1] })
check('员工删历史版本被拒(403)', r.code === 403, 'code=' + r.code)
const lisi = await login('lisi', '123456')
r = await call('POST', '/wendangxinxi/update', { token: lisi, body: { id: 14, wendangjieshao: '跨员工越权' } })
check('员工改其他员工文档被拒(403)', r.code === 403, 'code=' + r.code)

// 5 管理员治理
r = await call('GET', '/users/page?page=1&limit=10', { token: admin })
check('管理员可查账号列表', r.code === 0, 'code=' + r.code)
const d1 = await call('GET', '/wendangxinxi/detail/1')
r = await call('POST', '/wendangxinxi/update', { token: admin, body: { ...d1.data, wendangjieshao: d1.data.wendangjieshao } })
check('管理员可维护任意文档元数据', r.code === 0, 'code=' + r.code)
r = await call('GET', '/wendanglishi/page?wendangid=1&page=1&limit=5', { token: admin })
check('管理员可审计历史版本', r.code === 0, 'code=' + r.code)
r = await call('POST', '/wendangxinxi/delete', { token: admin, body: [mine.id] })
check('管理员可删除任意文档(清理冒烟数据)', r.code === 0, 'code=' + r.code)

// 报告
const pass = results.filter(x => x.pass).length
const md = ['# 墨页角色权限冒烟测试报告', '',
  '- 时间：' + new Date().toLocaleString('zh-CN', { hour12: false }),
  '- 范围：访客匿名只读 / 员工创作与归属 / 越权拦截 / 管理员治理 / 口令哈希登录',
  '- 结果：**' + pass + '/' + results.length + ' 通过**', '',
  '| # | 用例 | 结果 | 备注 |', '|---|---|---|---|',
  ...results.map((x, i) => '| ' + (i + 1) + ' | ' + x.name + ' | ' + (x.pass ? '✅' : '❌') + ' | ' + (x.detail || '') + ' |'),
  '', '复跑：`node scripts/smoke-test.mjs`（前置：后端已启动、database/migration-role-v3.sql 已执行）。', ''].join('\n')
fs.writeFileSync(path.join(root, 'docs', '角色权限冒烟测试报告.md'), md)
console.log('\n' + pass + '/' + results.length + ' passed; report -> docs/角色权限冒烟测试报告.md')
process.exit(pass === results.length ? 0 : 1)