# YIIY API Gateway

A REST API Gateway for AI Models, built on [Cloudflare Workers](https://workers.cloudflare.com/) + [Hono](https://hono.dev/).

Simple, Powerful, and Type-safe.

## Features

- **AI Chat Completions Proxy** - OpenAI-compatible `/v1/chat/completions` endpoint, supports streaming
- **Multi-model Support** - Configure multiple upstream AI providers via KV storage
- **API Key Verification** - Global API key + per-model key requirement
- **Maintenance Mode** - Toggle maintenance mode with custom message
- **Admin Panel** - Web-based management UI for all configurations
- **KV-based Configuration** - All settings stored in Cloudflare KV, no redeployment needed

## Quick Start

### Prerequisites

- Node.js >= 18
- pnpm
- Cloudflare account with Workers enabled

### Install Dependencies

```bash
pnpm install
```

### Local Development

```bash
# Start API dev server (with docs build)
pnpm dev

# Or run separately:
pnpm dev:api    # API only
pnpm dev:doc    # Docs only
```

### Deploy

```bash
# Deploy everything (build docs + deploy API)
pnpm deploy

# Or deploy separately:
pnpm deploy:doc   # Build docs
pnpm deploy:api   # Deploy API to Cloudflare Workers
```

## Configuration

### Wrangler Setup

Edit `wrangler.jsonc` to configure:

1. **Route** - Replace `api.yiiy.qzz.io` with your domain
2. **KV Namespace** - Replace the KV namespace ID with your own

```bash
# Create a new KV namespace
npx wrangler kv namespace create KV
# Then update the id in wrangler.jsonc
```

### First-time Initialization

After deployment, visit `https://your-domain/admin/` and:

1. Log in with default credentials: `root` / `passwd`
2. Click **Initialize KV** on the Dashboard
3. Change the default password in **Configuration** page

### KV Keys

| Key | Description | Default |
|---|---|---|
| `BASIC_AUTH` | Admin panel credentials, format: `user:pass;user2:pass2` | `root:passwd` |
| `API_KEY` | Global API key for model access verification | (empty) |
| `AI_MODELS` | JSON array of model configurations | `[]` |
| `MAINTENANCE_MODE` | Set to `on` to enable maintenance mode | (empty) |
| `MAINTENANCE_MESSAGE` | Custom message shown during maintenance | `503 Service Unavailable` |
| `INITED` | Whether KV has been initialized | `true` |

## API Reference

### Chat Completions

```
POST /v1/chat/completions
```

OpenAI-compatible chat completions endpoint.

**Request Body:**

```json
{
  "model": "gpt-4o",
  "messages": [
    { "role": "user", "content": "Hello!" }
  ],
  "stream": false
}
```

**With API Key (if model requires):**

```bash
curl -X POST https://your-domain/v1/chat/completions \
  -H "Authorization: Bearer your-api-key" \
  -H "Content-Type: application/json" \
  -d '{"model":"gpt-4o","messages":[{"role":"user","content":"Hello!"}]}'
```

Or include `apiKey` in the request body:

```json
{
  "model": "gpt-4o",
  "messages": [{ "role": "user", "content": "Hello!" }],
  "apiKey": "your-api-key"
}
```

### Model Configuration

Each model in `AI_MODELS` has this structure:

```json
{
  "id": "gpt-4o",
  "title": "GPT-4o",
  "apiKeyRequired": true,
  "endpoint": {
    "url": "https://api.openai.com/v1/chat/completions",
    "model": "gpt-4o",
    "apiKey": "sk-..."
  },
  "disabled": false
}
```

| Field | Type | Description |
|---|---|---|
| `id` | string | Model identifier used in API requests |
| `title` | string? | Display name (optional) |
| `apiKeyRequired` | boolean | Whether to verify API key on requests |
| `endpoint.url` | string | Upstream API endpoint URL |
| `endpoint.model` | string | Model name sent to upstream |
| `endpoint.apiKey` | string | API key for upstream provider |
| `disabled` | boolean | Disable this model without removing it |

### Admin API

All admin endpoints require HTTP Basic Authentication.

| Method | Path | Description |
|---|---|---|
| `ALL` | `/admin/ok` | Health check |
| `ALL` | `/admin/init` | Initialize KV with defaults |
| `GET` | `/admin/kv/list` | List all KV keys |
| `GET` | `/admin/kv/{key}` | Get a KV value |
| `PUT` | `/admin/kv/{key}` | Set a KV value |
| `DELETE` | `/admin/kv/{key}` | Delete a KV key |

## Admin Panel

Visit `https://your-domain/admin/` to access the web-based admin panel.

Pages:
- **Dashboard** - System status, quick actions, KV overview
- **Configuration** - Edit auth credentials, API key, maintenance mode
- **AI Models** - Add/edit/delete model configurations
- **KV Storage** - Raw KV key-value management

## Project Structure

```
src/
  index.ts              # App entry, route registration
  admin/
    index.ts            # Admin routes with Basic Auth
    init.ts             # KV initialization
    kv.ts               # KV CRUD operations
  api/
    index.ts            # API route registration
    v1/
      index.ts          # V1 API routes
      chat/
        index.ts        # Chat route registration
        completions/
          index.ts      # Chat completions handler
  middleware/
    maintenance.ts      # Maintenance mode check
  utils/
    json_resp.ts        # Standardized JSON response helpers
    models.ts           # Model config management & API key verification
    marked.tsx          # Markdown renderer
docs/
  index.md              # Documentation site homepage
  public/
    admin/
      index.html        # Admin panel (SPA)
```

## License

[MIT](LICENSE)
