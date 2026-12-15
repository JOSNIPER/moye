// 墨页角色功能合理性校准验证：建档收口 / 归属转移 / 级联清理 / 自助改密
// 运行：node scripts/verify-role-fit.mjs   （需后端 8080 已启动）
const BASE = 'http://localhost:8080/springbootpkh49'
const results = []
const check = (name, pass, detail = '') => {
  results.push({ name, pass: !!pass })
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
const login = async (u, p) => {
  const r = await call('POST', '/users/login', { form: { username: u, password: p } })
  return r.code === 0 ? r.token : null
}
const today = new Date().toISOString().slice(0, 10)
const docBody = (name) => ({ wendangmingcheng: name, leixing: '在线文档', neirong: '<p>v1</p>', neirongmd: ' ', fujian: '', faburiqi: today, wendangjieshao: '校准验证临时文档' })
const findDoc = async (name) => {
  const q = await call('GET', '/wendangxinxi/page?page=1&limit=1&wendangmingcheng=' + encodeURIComponent(name) + '&sidx=id&order=DESC')
  return q.data?.list?.[0]
}

const admin = await login('admin', '123')
const emp = await login('zhangsan', '123456')
const emp2 = await login('lisi', '123456')
check('三角色登录就绪', !!(admin && emp && emp2))

// 1 建档收口：管理员建档必须指定创建员工
let r = await call('POST', '/wendangxinxi/save', { token: admin, body: docBody('校准-管理员未指定创建人') })
check('管理员建档未指定创建人被拒', r.code !== 0, r.msg || '')
r = await call('POST', '/wendangxinxi/save', { token: admin, body: { ...docBody('校准-管理员建档'), zuozhe: 'lisi' } })
check('管理员建档指定员工创建人成功', r.code === 0, 'code=' + r.code)
let d = await findDoc('校准-管理员建档')
check('建档归属=指定员工', d && d.zuozhe === 'lisi', 'zuozhe=' + (d && d.zuozhe))

// 2 归属转移：管理员可转移给现有员工，不可转给管理员/不存在账号
r = await call('POST', '/wendangxinxi/update', { token: admin, body: { ...d, zuozhe: 'zhangsan' } })
check('管理员转移归属给员工成功', r.code === 0, 'code=' + r.code)
d = await findDoc('校准-管理员建档')
check('转移后归属=zhangsan', d && d.zuozhe === 'zhangsan', 'zuozhe=' + (d && d.zuozhe))
r = await call('POST', '/wendangxinxi/update', { token: admin, body: { ...d, zuozhe: 'admin' } })
check('归属转给管理员被拒', r.code !== 0, r.msg || '')
r = await call('POST', '/wendangxinxi/update', { token: admin, body: { ...d, zuozhe: '不存在账号' } })
check('归属转给不存在账号被拒', r.code !== 0, r.msg || '')

// 3 员工防篡改：新建时传他人归属仍记本人
r = await call('POST', '/wendangxinxi/add', { token: emp2, body: { ...docBody('校准-员工防篡改'), zuozhe: 'zhangsan' } })
let d2 = await findDoc('校准-员工防篡改')
check('员工新建归属强制记本人', d2 && d2.zuozhe === 'lisi', 'zuozhe=' + (d2 && d2.zuozhe))

// 4 级联清理：删除文档同时清理其历史快照
r = await call('POST', '/wendanglishi/save', { token: emp, body: { wendangid: d.id, wendangmingcheng: d.wendangmingcheng, leixing: '在线文档', neirong: '<p>v1</p>', neirongmd: ' ', xiangmu: '', beizhu: '校准快照' } })
check('归属员工可写快照', r.code === 0, 'code=' + r.code)
r = await call('POST', '/wendangxinxi/delete', { token: admin, body: [d.id, d2.id] })
check('管理员删除校准文档成功', r.code === 0, 'code=' + r.code)
r = await call('GET', '/wendanglishi/page?wendangid=' + d.id + '&page=1&limit=10')
check('删除后历史快照级联清空', r.code === 0 && (r.data?.total || 0) === 0, 'total=' + (r.data?.total))

// 5 自助改密：旧口令校验 + 新口令生效 + 还原
r = await call('POST', '/users/updatePass', { token: emp, form: { oldPassword: 'wrong', newPassword: 'abc123456' } })
check('旧口令错误改密被拒', r.code !== 0, r.msg || '')
r = await call('POST', '/users/updatePass', { token: emp, form: { oldPassword: '123456', newPassword: 'abc123456' } })
check('员工自助改密成功', r.code === 0, r.msg || '')
check('新口令可登录', !!(await login('zhangsan', 'abc123456')))
const empNew = await login('zhangsan', 'abc123456')
r = await call('POST', '/users/updatePass', { token: empNew, form: { oldPassword: 'abc123456', newPassword: '123456' } })
check('改回原口令成功', r.code === 0, r.msg || '')
check('原口令恢复可登录', !!(await login('zhangsan', '123456')))
r = await call('POST', '/users/updatePass', { form: { oldPassword: '123456', newPassword: 'abc123456' } })
check('匿名改密被拒(401)', r.code === 401, 'code=' + r.code)

const failed = results.filter(x => !x.pass)
console.log('\n' + (results.length - failed.length) + '/' + results.length + ' passed')
process.exit(failed.length ? 1 : 0)