# YIIY API Gateway

一个基于 Cloudflare Workers 构建的高性能 AI API 网关服务，提供 OpenAI 兼容的统一接口来访问多个 AI 模型提供商。

## ✨ 特性

- **多提供商支持** - 通过单一接口配置和访问多个 AI 模型提供商（OpenAI、Anthropic、Azure OpenAI 等）
- **OpenAI 兼容** - 完全兼容 OpenAI API 格式，可直接替换现有客户端
- **边缘计算性能** - 部署在 Cloudflare 全球网络上，低延迟高可用
- **动态配置** - 实时模型管理，无需重启服务
- **流式响应** - 支持实时流式输出，提升用户体验
- **内置管理面板** - 基于 Web 的配置管理界面
- **维护模式** - 支持优雅的维护模式切换

## 📋 目录

- [快速开始](#快速开始)
- [部署指南](#部署指南)
- [配置说明](#配置说明)
- [API 使用](#api-使用)
- [管理面板](#管理面板)
- [开发指南](#开发指南)

## 🚀 快速开始

### 前置要求

- Node.js 18+
- npm 或 pnpm
- Cloudflare 账号（用于部署）

### 安装依赖

```bash
npm install
```

### 本地开发

```bash
npm run dev
```

服务将在本地启动，默认地址：`http://localhost:8787`

### 初始化服务

首次使用需要初始化 KV 存储：

```bash
curl -X POST http://localhost:8787/admin/init -u root:passwd
```

这将创建默认配置：
- 默认管理员账号：`root:passwd`
- 维护模式：关闭
- 模型配置：空数组

⚠️ **重要**：请立即修改默认密码！

### 访问管理面板

1. 打开浏览器访问 `/admin`
2. 使用默认凭据登录（`root` / `passwd`）
3. 在 SECURITY 部分更新用户名和密码
4. 配置你的第一个模型

### 测试 API

```bash
curl -X POST http://localhost:8787/api/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
```

## 📦 部署指南

### 配置 Wrangler

编辑 `wrangler.jsonc` 文件：

```jsonc
{
  "name": "yiiy-api",
  "main": "src/index.ts",
  "compatibility_date": "2026-03-01",
  "routes": [
    {
      "pattern": "your-domain.com",  // 替换为你的域名
      "custom_domain": true
    }
  ],
  "kv_namespaces": [
    {
      "binding": "KV",
      "id": "your-kv-namespace-id"  // 替换为你的 KV 命名空间 ID
    }
  ]
}
```

### 创建 KV 命名空间

```bash
# 创建生产环境 KV 命名空间
wrangler kv:namespace create "KV"

# 创建预览环境 KV 命名空间（可选）
wrangler kv:namespace create "KV" --preview
```

将返回的 ID 填入 `wrangler.jsonc` 的 `kv_namespaces` 配置中。

### 部署到 Cloudflare

```bash
npm run deploy
```

部署成功后，访问你配置的域名即可使用服务。

## ⚙️ 配置说明

### 模型配置结构

每个模型配置是一个 JSON 对象：

```json
{
  "name": "gpt-4",                    // API 请求中使用的标识符
  "model": "gpt-4-turbo-preview",     // 发送给上游的实际模型名
  "url": "https://api.openai.com/v1/chat/completions",  // 上游 API 端点
  "apiKey": "sk-...",                 // 上游 API 密钥
  "enabled": true                     // 是否启用
}
```

### 配置示例

#### OpenAI GPT-4

```json
{
  "name": "gpt-4",
  "model": "gpt-4-turbo-preview",
  "url": "https://api.openai.com/v1/chat/completions",
  "apiKey": "sk-proj-...",
  "enabled": true
}
```

#### Anthropic Claude

```json
{
  "name": "claude-3-opus",
  "model": "claude-3-opus-20240229",
  "url": "https://api.anthropic.com/v1/messages",
  "apiKey": "sk-ant-...",
  "enabled": true
}
```

#### Azure OpenAI

```json
{
  "name": "azure-gpt4",
  "model": "gpt-4",
  "url": "https://your-resource.openai.azure.com/openai/deployments/gpt-4/chat/completions?api-version=2024-02-15-preview",
  "apiKey": "your-azure-key",
  "enabled": true
}
```

## 🔌 API 使用

### 基本请求

```bash
curl -X POST https://your-domain.com/api/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4",
    "messages": [
      {"role": "system", "content": "You are a helpful assistant."},
      {"role": "user", "content": "Hello!"}
    ],
    "temperature": 0.7,
    "max_tokens": 100
  }'
```

### 流式响应

```bash
curl -X POST https://your-domain.com/api/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4",
    "messages": [{"role": "user", "content": "Tell me a story"}],
    "stream": true
  }'
```

### JavaScript 示例

```javascript
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://your-domain.com/api/v1',
  apiKey: 'not-needed'  // 网关不需要 API key
});

const response = await client.chat.completions.create({
  model: 'gpt-4',
  messages: [{ role: 'user', content: 'Hello!' }]
});

console.log(response.choices[0].message.content);
```

### Python 示例

```python
from openai import OpenAI

client = OpenAI(
    base_url="https://your-domain.com/api/v1",
    api_key="not-needed"
)

response = client.chat.completions.create(
    model="gpt-4",
    messages=[{"role": "user", "content": "Hello!"}]
)

print(response.choices[0].message.content)
```

## 🎛️ 管理面板

访问 `/admin` 进入管理面板（需要 HTTP Basic 认证）。

### 功能模块

#### 1. 安全管理
- 更新管理员用户名和密码
- 支持多用户管理
- 安全的凭据存储

#### 2. 系统模式控制
- 开启/关闭维护模式
- 自定义维护提示信息
- 维护模式仅影响 `/api/*` 和 `/docs/*`
- 管理面板在维护期间仍可访问

#### 3. 模型配置管理
- 添加新模型配置
- 查看所有已配置模型
- 启用/禁用模型（不删除配置）
- 更新模型设置
- 删除模型配置

### 添加模型

1. 滚动到 "ADD MODEL CONFIG" 部分
2. 填写表单：
   - **Config Name**: API 请求中使用的标识符
   - **Model Name**: 发送给提供商的实际模型名
   - **API Endpoint**: 提供商的完整 API 端点 URL
   - **API Key**: 你的 API 密钥
3. 点击 "DEPLOY CONFIG"
4. 模型将出现在 "ACTIVE MODELS" 部分

## 🛠️ 开发指南

### 项目结构

```
yiiy-api/
├── src/
│   ├── index.ts              # 主入口文件
│   ├── admin/                # 管理面板相关
│   │   ├── index.ts
│   │   ├── init.ts           # KV 初始化
│   │   ├── kv.ts             # KV 操作 API
│   │   └── panel.ts          # 管理面板 UI
│   ├── api/                  # API 路由
│   │   └── v1/
│   │       └── chat/
│   │           └── completions/
│   │               └── index.ts  # 聊天完成端点
│   ├── docs/                 # 文档页面
│   ├── middleware/           # 中间件
│   │   └── maintenance.ts    # 维护模式检查
│   └── utils/                # 工具函数
│       ├── json_resp.ts      # JSON 响应助手
│       ├── marked.tsx        # Markdown 渲染
│       └── models.ts         # 模型配置管理
├── scripts/
│   └── build.mjs             # 构建脚本
├── package.json
├── tsconfig.json
└── wrangler.jsonc            # Cloudflare Workers 配置
```

### 构建项目

```bash
npm run build
```

构建脚本会处理 Markdown 文件并生成对应的 TypeScript 模块。

### 本地调试

```bash
npm run dev
```

Wrangler 会启动本地开发服务器，支持热重载。

### 类型生成

```bash
npm run cf-typegen
```

生成 Cloudflare Workers 绑定的 TypeScript 类型定义。

## 📚 API 文档

完整的 API 文档可在以下地址访问：

- **主文档**: `/docs`
- **API v1 参考**: `/docs/v1` 或 `src/api/v1/README.md`
- **服务状态**: `/`

## 🔒 安全建议

1. **立即更改默认密码** - 初始化后第一件事
2. **使用强密码** - 至少 16 个字符，包含大小写字母、数字和符号
3. **定期轮换 API 密钥** - 在各提供商处定期更新密钥
4. **监控访问日志** - 定期检查 Cloudflare Workers 日志
5. **分离环境** - 开发和生产使用不同的密钥和配置

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

## 📄 许可证

本项目采用 MIT 许可证。

## 🔗 相关资源

- [Hono 框架文档](https://hono.dev/)
- [Cloudflare Workers 文档](https://developers.cloudflare.com/workers/)
- [OpenAI API 参考](https://platform.openai.com/docs/api-reference)

---

**技术栈**: Cloudflare Workers + Hono + TypeScript + KV Storage
