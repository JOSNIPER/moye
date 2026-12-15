<template>
  <div class="page-container">
    <div class="page-header">
      <div>
        <h2 class="page-title">文档审计</h2>
        <p class="page-sub">共 {{ total }} 份文档 · 维护元数据、转移归属、审计正文、管理附件（正文创作请前往前台工作台）</p>
      </div>
    </div>

    <!-- 搜索栏 -->
    <el-card shadow="never" class="search-card">
      <el-form :inline="true" :model="query">
        <el-form-item label="文档名称">
          <el-input v-model="query.wendangmingcheng" placeholder="请输入文档名称" clearable style="width:200px" />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="query.leixing" placeholder="全部类型" clearable style="width:140px">
            <el-option v-for="t in typeOptions" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card shadow="never" style="margin-top:16px">
      <el-table :data="tableData" v-loading="loading" stripe border>
        <el-table-column prop="id" label="ID" width="90" />
        <el-table-column prop="wendangmingcheng" label="文档名称" min-width="150" />
        <el-table-column prop="leixing" label="类型" width="100">
          <template #default="{ row }"><el-tag size="small" effect="plain" :style="{ color: typeColor(row.leixing), borderColor: typeColor(row.leixing) + '55' }">{{ row.leixing }}</el-tag></template>
        </el-table-column>
        <el-table-column prop="xiangmu" label="项目" width="120" show-overflow-tooltip>
          <template #default="{ row }">
            <span v-if="row.xiangmu">{{ row.xiangmu }}</span>
            <span v-else style="color:#bfbfbf">未归属</span>
          </template>
        </el-table-column>
        <el-table-column prop="wendangjieshao" label="文档介绍" min-width="180" show-overflow-tooltip />
        <el-table-column prop="faburiqi" label="发布日期" width="120" />
        <el-table-column label="正文" width="90">
          <template #default="{ row }">
            <el-tag v-if="hasContent(row)" size="small" type="success" effect="light">在线正文</el-tag>
            <span v-else style="color:#bfbfbf">无</span>
          </template>
        </el-table-column>
        <el-table-column label="附件" width="90">
          <template #default="{ row }">
            <el-button v-if="row.fujian" link type="primary" size="small" @click="downloadFile(row.fujian)">下载</el-button>
            <span v-else style="color:#bfbfbf">无</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openDialog(row)">编辑信息</el-button>
            <el-button link type="success" size="small" @click="openContent(row)">审计正文</el-button>
            <el-button link type="warning" size="small" @click="openHistory(row)">历史审计</el-button>
            <el-button link type="danger" size="small" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.limit"
          :page-sizes="[5, 10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="loadData"
          @current-change="loadData"
        />
      </div>
    </el-card>

    <!-- 编辑信息弹窗（含归属转移；新建建档收口前台员工端） -->
    <el-dialog v-model="dialogVisible" title="编辑文档信息" width="560px" destroy-on-close>
      <el-form ref="formRef" :model="form" :rules="rules" label-width="90px">
        <el-form-item label="文档名称" prop="wendangmingcheng">
          <el-input v-model="form.wendangmingcheng" placeholder="请输入文档名称" />
        </el-form-item>
        <el-form-item label="类型" prop="leixing">
          <el-select v-model="form.leixing" placeholder="请选择类型" style="width:100%">
            <el-option v-for="t in typeOptions" :key="t" :label="t" :value="t" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建人" prop="zuozhe">
          <el-select v-model="form.zuozhe" placeholder="创建人员工（可转移归属）" style="width:100%" filterable>
            <el-option v-for="u in employeeOptions" :key="u.username" :label="u.username" :value="u.username" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属项目">
          <el-select v-model="form.xiangmu" placeholder="归属项目（可输入新建）" style="width:100%"
            filterable allow-create clearable default-first-option>
            <el-option v-for="p in projectOptions" :key="p" :label="p" :value="p" />
          </el-select>
        </el-form-item>
        <el-form-item label="发布日期" prop="faburiqi">
          <el-date-picker v-model="form.faburiqi" type="date" value-format="YYYY-MM-DD" placeholder="选择日期" style="width:100%" />
        </el-form-item>
        <el-form-item label="文档介绍">
          <el-input v-model="form.wendangjieshao" type="textarea" :rows="3" placeholder="请输入文档介绍" />
        </el-form-item>
        <el-form-item label="附件">
          <el-upload
            class="upload-demo"
            action="/springbootpkh49/file/upload"
            :on-success="handleUploadSuccess"
            :on-error="handleUploadError"
            :show-file-list="false"
            accept=".doc,.docx,.pdf,.ppt,.pptx,.xls,.xlsx,.txt,.zip"
          >
            <el-button type="primary" plain><el-icon><Upload /></el-icon> 上传文件</el-button>
          </el-upload>
          <div v-if="form.fujian" class="file-name">
            已上传：{{ form.fujian.split('/').pop() }}
          </div>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="saving" @click="handleSave">确定</el-button>
      </template>
    </el-dialog>

    <!-- 正文审计弹窗（只读查看，不提供编辑与保存） -->
    <el-dialog v-model="contentVisible" :title="'正文审计 · ' + contentRow.wendangmingcheng"
      width="860px" top="5vh" destroy-on-close>
      <div class="audit-tip">
        <el-icon><InfoFilled /></el-icon>
        <span>此处仅供审计查看。正文内容由前台工作台创作与维护，后台不提供正文编辑与保存。</span>
      </div>
      <div class="audit-body">
        <MdPreview v-if="contentRow.leixing === 'Markdown'" :modelValue="contentHtml" theme="light" />
        <div v-else class="content-preview" v-html="safeAuditHtml"></div>
      </div>
      <template #footer>
        <el-button type="primary" @click="contentVisible = false">关闭</el-button>
      </template>
    </el-dialog>

    <!-- 历史审计抽屉（只读追溯：谁在何时改了什么） -->
    <el-drawer v-model="historyVisible" :title="'历史审计 · ' + historyRow.wendangmingcheng" size="460px">
      <div class="audit-tip">
        <el-icon><InfoFilled /></el-icon>
        <span>只读追溯：前台保存正文、后台维护元数据均留痕；审计查看不产生快照。</span>
      </div>
      <div v-loading="historyLoading" class="history-list">
        <div v-for="(v, i) in versions" :key="v.id" class="history-item" @click="previewVersion(v)">
          <div class="history-main">
            <div class="history-title">
              <span class="history-index">v{{ versions.length - i }}</span>
              {{ v.beizhu || '编辑保存' }}
              <el-tag v-if="i === 0" size="small" type="success" effect="light">最新</el-tag>
            </div>
            <div class="history-meta">{{ v.bianjiren || '-' }} · {{ v.addtime }}</div>
          </div>
          <el-button link type="primary" size="small" @click.stop="previewVersion(v)">查看</el-button>
        </div>
        <el-empty v-if="!historyLoading && !versions.length" description="暂无历史版本" :image-size="60" />
      </div>
    </el-drawer>

    <!-- 版本预览（只读） -->
    <el-dialog v-model="previewVisible" :title="'版本预览 · ' + (previewRow.addtime || '')" width="760px" top="6vh">
      <div class="preview-meta">{{ previewRow.bianjiren }} · {{ previewRow.beizhu }}</div>
      <MdPreview v-if="previewRow.leixing === 'Markdown' && (previewRow.neirongmd || '').trim()"
        :modelValue="previewRow.neirongmd" theme="light" />
      <div v-else class="content-preview preview-body" v-html="safePreviewHtml"></div>
      <template #footer>
        <el-button type="primary" @click="previewVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { MdPreview } from 'md-editor-v3'
import 'md-editor-v3/lib/style.css'
import DOMPurify from 'dompurify'
import { wendangApi, lishiApi, usersApi, typeColor } from '@/api'

const loading = ref(false)
const saving = ref(false)
const tableData = ref([])
const total = ref(0)
const typeOptions = ['Word', 'PDF', 'PPT', 'Excel', '在线文档', 'Markdown', '其他']
const query = reactive({ page: 1, limit: 10, wendangmingcheng: '', leixing: '' })
const projectOptions = ref([])

const adminName = () => {
  try { return JSON.parse(localStorage.getItem('userInfo'))?.username || '管理员' } catch { return '管理员' }
}
// 元数据变更留痕（后台编辑人记管理员用户名，正文留痕由前台创作时写入）
function snapshot(doc, beizhu) {
  return lishiApi.save({
    wendangid: doc.id, wendangmingcheng: doc.wendangmingcheng, leixing: doc.leixing,
    neirong: doc.neirong || '', neirongmd: doc.neirongmd || '', xiangmu: doc.xiangmu || '',
    bianjiren: adminName(), beizhu
  }).catch(e => console.error('历史快照写入失败', e))
}
async function loadProjects() {
  const res = await wendangApi.page({ page: 1, limit: 1000 })
  const set = new Set()
  ;(res.data?.list || []).forEach(d => { const p = (d.xiangmu || '').trim(); if (p) set.add(p) })
  projectOptions.value = [...set]
}

// 正文审计（只读）
const contentVisible = ref(false)
const contentRow = ref({})
const contentHtml = ref('')

function hasContent(row) {
  const html = row.neirong || ''
  const md = (row.neirongmd || '').trim()
  return md.length > 0 || html.replace(/<[^>]+>/g, '').trim().length > 0 || /<img|<table/i.test(html)
}
function openContent(row) {
  contentRow.value = row
  contentHtml.value = row.leixing === 'Markdown' ? (row.neirongmd || '') : (row.neirong || '')
  if (contentHtml.value === ' ') contentHtml.value = ''
  contentVisible.value = true
}
// 说明：后台不提供正文编辑与保存。正文的创作/修改统一在前台工作台完成，
// 后台仅保留只读审计（见 front/src/views/DocEditor.vue）。
// 富文本审计渲染前消毒，防存储型 XSS
const safeAuditHtml = computed(() => DOMPurify.sanitize(contentHtml.value || '暂无正文内容'))

// 历史审计（只读）：追溯正文与元数据的每次留痕
const historyVisible = ref(false)
const historyLoading = ref(false)
const historyRow = ref({})
const versions = ref([])
const previewVisible = ref(false)
const previewRow = ref({})
const safePreviewHtml = computed(() => DOMPurify.sanitize(previewRow.value.neirong || '<p>（空正文）</p>'))

async function openHistory(row) {
  historyRow.value = row
  historyVisible.value = true
  historyLoading.value = true
  try {
    const res = await lishiApi.page({ wendangid: row.id, page: 1, limit: 50 })
    versions.value = res.data?.list || []
  } finally { historyLoading.value = false }
}
function previewVersion(v) { previewRow.value = v; previewVisible.value = true }

const dialogVisible = ref(false)
const formRef = ref()
const form = reactive({ id: null, wendangmingcheng: '', leixing: '', xiangmu: null, wendangjieshao: '', fujian: '', faburiqi: '', zuozhe: '' })
const originalZuozhe = ref('')
const employeeOptions = ref([])
const rules = {
  wendangmingcheng: [{ required: true, message: '请输入文档名称', trigger: 'blur' }],
  leixing: [{ required: true, message: '请选择类型', trigger: 'change' }],
  zuozhe: [{ required: true, message: '请选择创建人员工', trigger: 'change' }]
}
async function loadEmployees() {
  const res = await usersApi.page({ page: 1, limit: 100, role: '员工' })
  employeeOptions.value = res.data?.list || []
}

async function loadData() {
  loading.value = true
  try {
    const params = { page: query.page, limit: query.limit }
    // 后端 likeOrEq 约定：值含 % 才是 LIKE 模糊匹配（_like 后缀不被解析），类型筛选保持精确匹配
    if (query.wendangmingcheng) params.wendangmingcheng = `%${query.wendangmingcheng}%`
    if (query.leixing) params.leixing = query.leixing
    const res = await wendangApi.page(params)
    tableData.value = res.data?.list || []
    total.value = res.data?.total || 0
  } finally {
    loading.value = false
  }
}

function handleSearch() { query.page = 1; loadData() }
function resetSearch() { query.wendangmingcheng = ''; query.leixing = ''; handleSearch() }

function openDialog(row) {
  Object.assign(form, row)
  originalZuozhe.value = row.zuozhe || ''
  // 历史档案归属可能为管理员（基线回填），保留当前值选项以便"不变"提交
  if (row.zuozhe && !employeeOptions.value.some(u => u.username === row.zuozhe)) {
    employeeOptions.value = [{ username: row.zuozhe }, ...employeeOptions.value]
  }
  dialogVisible.value = true
}

async function handleSave() {
  await formRef.value.validate()
  saving.value = true
  try {
    const payload = { ...form, xiangmu: form.xiangmu || null }
    const transferred = form.zuozhe !== originalZuozhe.value
    await wendangApi.update(payload)
    await snapshot(payload, transferred ? '后台转移归属' : '后台维护元数据')
    ElMessage.success(transferred ? '归属已转移给 ' + form.zuozhe : '修改成功')
    dialogVisible.value = false
    loadData()
    loadProjects()
  } finally {
    saving.value = false
  }
}

async function handleDelete(row) {
  await ElMessageBox.confirm(`确定删除「${row.wendangmingcheng}」吗？`, '提示', { type: 'warning' })
  await wendangApi.delete([row.id])
  ElMessage.success('删除成功')
  loadData()
}

function handleUploadSuccess(res) {
  if (res.code === 0) {
    form.fujian = `/springbootpkh49/upload/${res.file}`
    ElMessage.success('上传成功')
  } else {
    ElMessage.error('上传失败')
  }
}
function handleUploadError() { ElMessage.error('上传失败，请检查后端服务') }

function downloadFile(url) {
  window.open(url.startsWith('http') ? url : url, '_blank')
}

onMounted(() => { loadData(); loadProjects(); loadEmployees() })
</script>

<style scoped>
.page-sub { color: var(--text-3); font-size: 13px; margin: 4px 0 0; }
.search-card :deep(.el-form-item) { margin-bottom: 0; }
.pagination { display: flex; justify-content: flex-end; margin-top: 16px; }
.file-name { font-size: 12px; color: #18a058; margin-top: 6px; }
.card-type-tag :deep(.el-tag) { border-radius: 4px; }

/* 正文审计（只读） */
.audit-tip {
  display: flex; align-items: center; gap: 8px; font-size: 13px;
  padding: 10px 14px; margin-bottom: 14px; border-radius: 10px;
  background: var(--brand-soft, #e6f6ef); color: #0a7c58;
}
.audit-body {
  max-height: 460px; overflow: auto; padding: 16px;
  border: 1px solid var(--border-light, #e5e7eb); border-radius: 10px;
}
.content-preview { font-size: 14px; line-height: 1.8; color: var(--text-1, #262626); }
.content-preview img { max-width: 100%; }
.content-preview table { width: 100%; border-collapse: collapse; }
.content-preview :deep(td), .content-preview :deep(th) { border: 1px solid var(--border-light, #e5e7eb); padding: 6px 10px; }

/* 历史审计（只读） */
.history-list { padding: 0 4px; }
.history-item {
  display: flex; align-items: center; gap: 10px; padding: 12px 14px;
  border: 1px solid #ececec; border-radius: 12px;
  margin-bottom: 8px; cursor: pointer; transition: transform .2s ease, box-shadow .2s ease;
}
.history-item:hover { transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0, 60, 35, .08); }
.history-main { flex: 1; min-width: 0; }
.history-title { font-size: 13px; font-weight: 600; display: flex; align-items: center; gap: 8px; }
.history-index { color: #8c8c8c; font-weight: 500; font-size: 11px; }
.history-meta { font-size: 11px; color: #8c8c8c; margin-top: 4px; }
.preview-meta { font-size: 12px; color: #8c8c8c; margin-bottom: 12px; }
.preview-body { max-height: 60vh; overflow-y: auto; }
</style>
