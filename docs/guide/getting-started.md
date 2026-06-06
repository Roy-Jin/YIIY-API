# Getting Started

## Prerequisites

- **Node.js** >= 18
- **pnpm** - Package manager
- **Cloudflare account** - with Workers enabled

## Installation

```bash
# Clone the repository
git clone https://github.com/Roy-Jin/yiiy-api.git
cd yiiy-api

# Install dependencies
pnpm install
```

## Wrangler Setup

Edit [`wrangler.jsonc`](file:///c:/Users/Roy-Jin/CODE/Projects/WEB/MyGit_Projects/YIIY-API/wrangler.jsonc) to configure your deployment:

1. **Route** - Replace `api.yiiy.qzz.io` with your own domain
2. **KV Namespace** - Replace the KV namespace ID with your own

```bash
# Create a new KV namespace
npx wrangler kv namespace create KV

# Generate TypeScript types for bindings
pnpm cf-typegen
```

## Local Development

```bash
# Start everything (build docs + start API dev server)
pnpm dev

# Or run separately:
pnpm api:dev     # API only (wrangler dev)
pnpm docs:dev    # Docs only (vitepress dev)
```

The API dev server will start at `http://localhost:8787`.

## Deploy

```bash
# Deploy everything (build docs + deploy API)
pnpm deploy

# Or deploy separately:
pnpm docs:build   # Build documentation site
pnpm api:deploy   # Deploy API to Cloudflare Workers
```

## First-time Initialization

After deployment, visit `https://your-domain/admin/` and:

1. **Log in** with default credentials: `root` / `passwd`
2. Click **Initialize KV** on the admin panel
3. Change the default password in the **Configuration** page

## Next Steps

- Learn about [Configuration](./configuration) - KV keys, model setup, and auth
- Explore the [Admin Panel](./admin-panel) - web-based management UI
- Read the [API Reference](/api/chat-completions) - chat completions and admin API