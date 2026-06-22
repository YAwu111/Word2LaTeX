# Word2LaTeX

将 Word（`.docx`）文档智能转换为 LaTeX 的全栈 Web 应用。上传文档后，系统自动提取文本内容，调用 DeepSeek AI 生成可编译的 LaTeX 源码，并在前端提供原文件预览、排版参数调节、LaTeX 编译预览与源码编辑等功能。

## 功能特性

- **Word 文档上传**：支持拖拽上传，仅接受 `.docx` 格式，单文件最大 20 MB
- **AI 智能转换**：基于 DeepSeek 大模型，保留标题、列表、强调与段落结构
- **双栏对比预览**：左侧原 Word 预览，右侧 LaTeX 编译预览 / 源码视图
- **排版参数调节**：行高、字号、字间距、段间距，同步作用于 Word 预览与 LaTeX 输出
- **用户系统**：注册 / 登录（JWT），上传文档需先登录
- **异步转换**：上传后后台异步处理，前端轮询转换状态
- **API 文档**：后端内置 Swagger，便于调试与集成

## 系统架构

项目采用三服务微架构：

```
┌─────────────────┐     HTTP/JWT      ┌──────────────────────────┐
│  Frontend       │ ◄──────────────► │  Backend (NestJS)         │
│  React + Vite   │   :5173 → :3000   │  用户 / 文档 / 数据库      │
└─────────────────┘                   └────────────┬─────────────┘
                                                   │ 服务间调用
                                                   │ x-service-secret
                                                   ▼
                                        ┌──────────────────────────┐
                                        │  AI Server (NestJS)      │
                                        │  DOCX 解析 + DeepSeek    │
                                        └──────────────────────────┘
```

### 转换流程

1. 用户在前端上传 `.docx` 文件
2. Backend 保存文件至本地，创建文档记录（状态 `pending`），并调用 AI Server
3. AI Server 使用 Mammoth 提取文本，调用 DeepSeek API 生成 LaTeX
4. AI Server 通过回调接口通知 Backend 转换进度（`processing` → `completed` / `failed`）
5. 前端轮询文档状态，完成后拉取 LaTeX 内容并展示

## 技术栈

| 模块 | 技术 |
|------|------|
| 前端 | React 19、TypeScript、Vite、Tailwind CSS、React Router、latex.js、docx-preview |
| 后端 | NestJS 11、TypeORM、SQLite（sql.js）、JWT、Swagger |
| AI 服务 | NestJS 11、Mammoth、DeepSeek Chat Completions API |

## 环境要求

- **Node.js** ≥ 18（推荐 20+）
- **pnpm**（后端与 AI 服务使用 pnpm；前端可用 npm / pnpm）
- **DeepSeek API Key**（[DeepSeek 开放平台](https://platform.deepseek.com/) 申请）

## 快速开始

### 1. 克隆并进入项目

```bash
cd word2LateX
```

### 2. 配置环境变量

各子项目需单独配置 `.env` 文件（可从 `.env.example` 复制）：

#### AI Server（`aiServer/`）

```bash
cd aiServer
cp .env.example .env
```

编辑 `aiServer/.env`，**必须填写** `DEEPSEEK_API_KEY`：

```env
PORT=3001
DEEPSEEK_API_KEY=sk-xxxxxxxx          # 必填
DEEPSEEK_BASE_URL=https://api.deepseek.com
DEEPSEEK_MODEL=deepseek-v4-flash
AI_SERVICE_SECRET=dev-ai-service-secret
LATEX_OUTPUT_DIR=./outputs
```

#### Backend（`backend/word2-late-x-design-backend/`）

```bash
cd backend/word2-late-x-design-backend
cp .env.example .env
```

默认配置即可本地开发，`AI_SERVICE_SECRET` 需与 AI Server 保持一致：

```env
PORT=3000
DATABASE_PATH=./data/word2latex.sqlite
JWT_SECRET=change-me-in-production-use-a-long-random-string
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
AI_SERVER_URL=http://localhost:3001
AI_SERVICE_SECRET=dev-ai-service-secret
BACKEND_PUBLIC_URL=http://localhost:3000
```

#### Frontend（`frontend/word2LateX-design-web/`）

创建 `frontend/word2LateX-design-web/.env`：

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### 3. 安装依赖

在三个子项目中分别安装：

```bash
# AI Server
cd aiServer
pnpm install

# Backend
cd ../backend/word2-late-x-design-backend
pnpm install

# Frontend
cd ../../frontend/word2LateX-design-web
pnpm install   # 或 npm install
```

### 4. 启动服务

需要**同时运行三个服务**，建议开三个终端：

```bash
# 终端 1 — AI Server（端口 3001）
cd aiServer
pnpm run start:dev

# 终端 2 — Backend（端口 3000）
cd backend/word2-late-x-design-backend
pnpm run start:dev

# 终端 3 — Frontend（端口 5173）
cd frontend/word2LateX-design-web
pnpm run dev     # 或 npm run dev
```

### 5. 访问应用

| 地址 | 说明 |
|------|------|
| http://localhost:5173 | 前端 Web 界面 |
| http://localhost:3000/api/docs | Backend Swagger API 文档 |
| http://localhost:3000/api/health | Backend 健康检查 |

## 使用指南

### 注册与登录

1. 打开首页，点击「上传 Word 文档」
2. 未登录时会跳转至登录页；可切换至注册
3. 注册要求：
   - 用户名：3–20 位字母、数字或下划线
   - 密码：大于 6 位
   - 邮箱、手机号为可选项

### 上传与转换

1. 登录后进入上传页（`/upload`）
2. 拖拽或选择 `.docx` 文件（≤ 20 MB）
3. 点击「开始上传并转换」
4. 自动跳转至转换结果页（`/result`），等待 AI 处理

### 查看转换结果

转换结果页分为左右两栏：

- **左侧 — 原文件**：Word 文档预览，可下载原文件；靠近左缘可展开排版设置面板
- **右侧 — LaTeX**：支持「编译预览」与「源码」两种视图，可复制或下载 `.tex` 文件

排版参数（行高、字号、字间距、段间距）会同步影响两侧预览效果。

### 文档状态说明

| 状态 | 含义 |
|------|------|
| `pending` | 已上传，等待 AI 服务处理 |
| `processing` | AI 正在转换 |
| `completed` | 转换成功，可查看 LaTeX |
| `failed` | 转换失败，页面会显示错误信息 |

## 项目结构

```
word2LateX/
├── frontend/word2LateX-design-web/   # 前端 React 应用
│   ├── src/
│   │   ├── pages/                    # 首页、上传、结果、登录注册
│   │   ├── components/               # UI 组件、转换预览、上传区
│   │   ├── lib/api/                  # API 请求封装
│   │   └── hooks/                    # 文档状态轮询等
│   └── .env                          # VITE_API_BASE_URL
│
├── backend/word2-late-x-design-backend/  # 主后端
│   ├── src/modules/
│   │   ├── auth/                     # 注册、登录、JWT
│   │   ├── documents/                # 文档上传、列表、LaTeX 获取
│   │   └── ai/                       # 调用 AI Server
│   ├── uploads/                      # 上传文件存储（运行时生成）
│   ├── outputs/                      # LaTeX 输出（运行时生成）
│   └── data/                         # SQLite 数据库（运行时生成）
│
└── aiServer/                         # AI 转换微服务
    ├── src/modules/conversion/       # DOCX 解析、DeepSeek 调用、回调
    ├── outputs/                      # LaTeX 输出（运行时生成）
    └── .env                          # DeepSeek API Key 等
```

## API 概览

所有 Backend 接口前缀为 `/api`，除标注 `@Public()` 的接口外，均需在请求头携带 JWT：

```
Authorization: Bearer <token>
```

### 认证

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/profile` | 获取当前用户信息 |

### 文档

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/documents/upload` | 上传 Word 文档（multipart，`file` 字段） |
| GET | `/api/documents` | 获取当前用户文档列表 |
| GET | `/api/documents/:id` | 获取文档详情 |
| GET | `/api/documents/:id/file` | 下载 / 预览原始 Word |
| GET | `/api/documents/:id/latex` | 获取转换后的 LaTeX 内容 |

完整接口说明与在线调试请访问 Swagger：http://localhost:3000/api/docs

## 环境变量参考

### AI Server

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `3001` | 服务端口 |
| `DEEPSEEK_API_KEY` | — | DeepSeek API 密钥（**必填**） |
| `DEEPSEEK_BASE_URL` | `https://api.deepseek.com` | API 地址 |
| `DEEPSEEK_MODEL` | `deepseek-v4-flash` | 使用的模型 |
| `AI_SERVICE_SECRET` | — | 与 Backend 共享的服务间密钥 |
| `LATEX_OUTPUT_DIR` | `./outputs` | LaTeX 文件输出目录 |

### Backend

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `PORT` | `3000` | 服务端口 |
| `DATABASE_PATH` | `./data/word2latex.sqlite` | SQLite 数据库路径 |
| `JWT_SECRET` | — | JWT 签名密钥（生产环境务必修改） |
| `JWT_EXPIRES_IN` | `7d` | Token 有效期 |
| `UPLOAD_DIR` | `./uploads` | 上传文件目录 |
| `MAX_UPLOAD_SIZE` | `20971520` | 最大上传大小（字节，默认 20 MB） |
| `CORS_ORIGINS` | — | 允许的前端来源，逗号分隔 |
| `AI_SERVER_URL` | `http://localhost:3001` | AI Server 地址 |
| `AI_SERVICE_SECRET` | — | 服务间密钥，需与 AI Server 一致 |
| `BACKEND_PUBLIC_URL` | `http://localhost:3000` | Backend 对外 URL（供 AI 回调） |

### Frontend

| 变量 | 默认值 | 说明 |
|------|--------|------|
| `VITE_API_BASE_URL` | — | Backend API 地址，如 `http://localhost:3000/api` |

## 开发与构建

```bash
# 前端 — 开发 / 构建
cd frontend/word2LateX-design-web
pnpm run dev
pnpm run build
pnpm run preview

# Backend — 开发 / 构建 / 生产
cd backend/word2-late-x-design-backend
pnpm run start:dev
pnpm run build
pnpm run start:prod

# AI Server — 开发 / 构建 / 生产
cd aiServer
pnpm run start:dev
pnpm run build
pnpm run start:prod
```

## 常见问题

### 上传后状态一直为「排队中」或变为「转换失败」

- 确认 **AI Server 已启动**（默认 http://localhost:3001）
- 确认 `aiServer/.env` 中已配置有效的 `DEEPSEEK_API_KEY`
- 确认 Backend 与 AI Server 的 `AI_SERVICE_SECRET` 一致
- 查看 AI Server 终端日志中的具体错误信息

### 前端无法连接后端

- 确认 Backend 已启动（默认 http://localhost:3000）
- 检查 `frontend/.env` 中 `VITE_API_BASE_URL` 是否正确
- 确认 Backend 的 `CORS_ORIGINS` 包含前端地址（如 `http://localhost:5173`）

### 仅支持 .docx，不支持 .doc

旧版 Word 格式（`.doc`）不被支持。请用 Microsoft Word 或 WPS 将文档另存为 `.docx` 后再上传。

### LaTeX 编译预览不完整

前端使用 [latex.js](https://latex.js.org/) 做浏览器内预览，并非完整 TeX 发行版。复杂宏包、自定义命令或大型文档可能预览不全，建议将生成的 `.tex` 文件下载后使用 TeX Live / MiKTeX 本地编译。

## 注意事项

- 本项目为开发/演示用途，生产部署请修改 `JWT_SECRET`、`AI_SERVICE_SECRET` 等敏感配置
- DeepSeek API 调用会产生费用，请关注用量与配额
- 上传的 Word 文件与生成的 LaTeX 默认存储在本地磁盘，请注意磁盘空间与数据安全

## License

各子项目默认 `UNLICENSED`，仅供个人学习与研究使用。
