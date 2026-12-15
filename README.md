# 墨页 · 在线文档管理平台

> 面向企业内部知识沉淀的轻量在线文档管理平台：写作、管理、沉淀与分享，一个工作台就够了。

[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)
![Vue](https://img.shields.io/badge/Vue-3.5.45-42b883.svg)
![SpringBoot](https://img.shields.io/badge/SpringBoot-2.2.2-6db33f.svg)
![MySQL](https://img.shields.io/badge/MySQL-8.0-4479a1.svg)
![Vite](https://img.shields.io/badge/Vite-6.4-646cff.svg)

仓库地址：[Gitee](https://gitee.com/josniper/moye) ｜ [GitHub](https://github.com/JOSNIPER/moye)

## 项目简介

墨页解决团队文档分散存放、格式割裂、版本缺乏追溯的问题。系统采用前后端分离的三层架构：统一 SpringBoot 后端提供 REST 接口与 Token 鉴权，前台工作台与管理后台为两个独立 Vue 3 应用。按企业内场景划分**访客、员工、管理员**三类角色——访客匿名只读浏览，员工登录后创作并维护本人文档，管理员在后台做组织、账号、公告治理与文档审计，正文创作单一写入口收口前台，避免双端争抢同一份内容。

## 功能特性

- **双引擎写作**：wangEditor 富文本与 md-editor-v3 Markdown 按类型切换，正文双字段落库（HTML + Markdown 源码）
- **纸张式阅读**：沉浸排版、富文本全局统一样式、Markdown 预览渲染、代码块与表格完整支持
- **历史版本**：保存自动快照、单篇保留最近 50 版、逐版预览、恢复前自动快照防丢稿
- **Markdown 全链路**：.md 导入 / 编辑 / 预览 / 下载；整页拖拽导入 Office 与 .md 自动建档
- **项目分类**：跨格式聚合归属，侧栏实时计数，与类型筛选、全局模糊搜索可叠加
- **附件管理**：Word / PPT / Excel 上传、Office 标准色徽章、原文件下载
- **三角色权限**：后端角色守卫 + 创建人归属校验 + 口令加盐哈希 + 富文本 XSS 消毒
- **治理闭环**：管理员建档须指定创建员工、可转移文档归属；删除文档级联清理历史快照；员工可自助修改密码
- **外观偏好**：亮 / 真暗色双主题、减少动效、默认视图，localStorage 持久化
- **官网落地页**：滚动显现、实时计数、格式跑马灯等纯 CSS 动效，宣传内容全部对应真实功能

## 角色权限矩阵

| 能力 | 访客（匿名） | 员工（前台登录） | 管理员（后台登录） |
|---|---|---|---|
| 浏览 / 检索 / 阅读 / 下载 | ✅ | ✅ | ✅（审计视角） |
| 历史版本查看 | ✅ 只读 | ✅ | ✅ 只读审计 |
| 历史版本恢复 | ❌ | ✅ 仅本人文档 | ❌ |
| 新建 / 编辑 / 保存正文 | ❌ | ✅ 仅本人文档 | ❌ 正文只读审计 |
| 删除文档 | ❌ | ✅ 仅本人文档 | ✅ 任意文档（级联清理快照） |
| 文档归属转移 | ❌ | ❌ | ✅ 仅转给现有员工 |
| 修改本人密码 | ❌ | ✅ 设置菜单自助 | ✅ 自助接口 |
| 附件上传 / 拖拽导入 | ❌ | ✅ | ✅ 维护附件字段 |
| 公告发布 / 编辑 | ❌ | ❌ | ✅ |
| 部门 / 岗位 / 员工 / 账号 | ❌ | ❌ | ✅ |
| 数据看板 | ❌ | 概览只读统计 | ✅ |

权限不止于界面隐藏：拦截器角色守卫对越权请求返回 403，文档 `zuozhe` 创建人字段做归属校验，快照编辑人由服务端按登录态记名防伪造。详见 [角色分工说明](docs/角色分工说明.md)。

## 技术栈

| 层 | 技术 | 版本 |
|---|---|---|
| 后端框架 | SpringBoot | 2.2.2.RELEASE |
| ORM | MyBatis-Plus | 2.3 |
| 数据库 | MySQL | 8.0.46 |
| 运行时 | JDK | 1.8 |
| 前端框架 | Vue | 3.5.45 |
| 构建 | Vite | 6.4.6 |
| 组件库 | Element Plus | 2.14.8 |
| 富文本编辑器 | wangEditor | 5.1.23 |
| Markdown 编辑器 | md-editor-v3 | 7.1.1 |
| XSS 消毒 | DOMPurify | 3.5.x |
| 状态 / 路由 / 请求 | Pinia 2.3.1 / vue-router 4.6.5 / axios 1.21.1 | — |

## 系统架构

```mermaid
flowchart LR
  subgraph 浏览器
    F[前台工作台 :5174<br/>官网 / 文档中心 / 阅读 / 员工创作]
    A[管理控制台 :5173<br/>看板 / 文档审计 / 公告 / 组织账号]
  end
  subgraph SpringBoot :8080
    I[AuthorizationInterceptor<br/>Token 验签 + 角色守卫]
    C[Controller<br/>归属校验 / 服务端记名快照]
  end
  DB[(MySQL 8<br/>springbootpkh49)]
  FS[上传文件目录]
  F -->|Vite 代理 /springbootpkh49| I
  A -->|Vite 代理 /springbootpkh49| I
  I --> C
  C --> DB
  C --> FS
```

接口约定：统一 `R` 响应体，`code=0` 成功、`401` 未登录、`403` 越权，HTTP 状态恒为 200；读接口标 `@IgnoreAuth` 对访客开放，写接口须携带 `Token` 头；会话存 `token` 表，约 1 小时过期。

## 目录结构

```
├── front/                      # 前台工作台 + 官网（5174）
├── admin/                      # 管理控制台（5173）
├── backend/                    # SpringBoot 后端（8080，context /springbootpkh49）
├── database/
│   ├── db.sql                  # 现库完整基线（结构 + 演示数据）
│   └── migration-role-v3.sql   # 旧库升级迁移（角色 / 哈希 / 创建人字段）
├── scripts/
│   ├── seed-demo-content.mjs   # 演示内容种子（可重复运行）
│   ├── smoke-test.mjs          # 角色权限冒烟 23 用例
│   └── verify-role-fit.mjs     # 角色功能校准 18 用例
├── docs/                       # 说明文档、冒烟报告与 19 张实测截图
├── brand/                      # 品牌图标源图
├── 一键启动.bat / 一键关闭.bat   # Windows 一键起停（幂等）
├── 项目功能与设计总说明.md       # 功能 / 设计 / 工程合并总览
└── LICENSE                     # MIT
```

## 快速上手

### 方式一：一键启动（Windows）

双击 `一键启动.bat`：自动检查 MySQL 服务、后端 jar、双前端 dev 服务，已在跑的跳过，缺依赖自动 `npm i`，就绪后打开前台页面。关闭双击 `一键关闭.bat`（只关三个服务，不动 MySQL）。

### 方式二：手动启动

1. **数据库**：MySQL 导入 `database/db.sql`（库名 `springbootpkh49`，默认 root / 123456，可在 `application.yml` 修改）；旧库升级执行 `database/migration-role-v3.sql`
2. **后端**：IDE 运行 `com.SpringbootSchemaApplication`，或 `mvn package -DskipTests` 后 `java -jar`（8080）
3. **后台**：`cd admin && npm i && npm run dev` → http://localhost:5173
4. **前台**：`cd front && npm i && npm run dev` → http://localhost:5174

### 演示账号

| 角色 | 入口 | 账号 / 口令 |
|---|---|---|
| 访客 | 前台 5174 | 无需账号，匿名只读 |
| 员工 | 前台 5174 `/login` | zhangsan / 123456、lisi / 123456 |
| 管理员 | 后台 5173 | admin / 123 |

口令以 SHA-256(口令:用户名) 加盐哈希入库，库中无明文；以上口令仅用于本机演示环境。

### 回归验证

```bash
node scripts/smoke-test.mjs   # 角色权限冒烟 23 用例（匿名 / 员工 / 管理员 + 越权拦截）
node scripts/verify-role-fit.mjs  # 角色功能校准 18 用例（建档收口 / 归属转移 / 级联清理 / 自助改密）
cd front && npm run build     # 前台生产构建
cd admin && npm run build     # 后台生产构建
```

## 界面预览

官网首屏（浅色极简 + 纯 CSS 动效）：

![官网首屏](docs/预览截图/09-墨页官网首屏.png)

文档中心（类型徽章 / 项目归属 / 筛选计数，员工登录态）：

![文档中心](docs/预览截图/12-功能文档中心.png)

历史版本抽屉（v1–v4 快照与恢复入口，创建者视角）：

![历史版本](docs/预览截图/19-ID统一与历史完好.png)

真暗色模式（完整变量层切换）：

![暗色模式](docs/预览截图/08-暗色模式.png)

更多界面见 `docs/预览截图/`（19 张实测存证）。

## 安全设计

- 拦截器角色守卫：组织账号全模块、公告写接口、历史删除仅管理员
- 文档创建人归属校验：员工改 / 删 / 写快照仅限自有文档，越权 403
- 口令加盐哈希（SHA-256，用户名作每用户独立盐），登录 / 改密 / 重置统一哈希比对
- 快照编辑人服务端记名，前端传值被忽略
- 富文本渲染经 DOMPurify 消毒，搜索高亮先转义再包裹，防存储型 XSS
- 排序字段 SQL 注入过滤；演示口令与真实数据隔离
- 删除文档级联清理历史快照；管理员建档须指定创建员工，归属仅可转移给现有员工

## 文档索引

| 文档 | 内容 |
|---|---|
| [项目功能与设计总说明](项目功能与设计总说明.md) | 功能 / 设计 / 工程合并总览（答辩用） |
| [角色分工说明](docs/角色分工说明.md) | 三角色职责、后端强制校验、答辩话术与验收清单 |
| [角色权限冒烟测试报告](docs/角色权限冒烟测试报告.md) | 23 用例逐条结果 |
| [前端项目运行说明](docs/前端项目运行说明.md) | 环境、启动、打包与部署 |
| [项目快速上手](docs/项目快速上手.md) | 最短路径跑通项目 |
| [项目初步分析](docs/项目初步分析.md) | 模板源码分析与改造决策 |
| [系统定位分析与改进建议](docs/系统定位分析与改进建议.md) | 定位演进与后续方向 |

## 许可证

[MIT](LICENSE) © 2026 JOSNIPER