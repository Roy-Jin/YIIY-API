---
layout: home
hero:
  name: YIIY API
  text: |
    A REST API Gateway
    For Chat Models.
  tagline: Simple, Powerful, and Type-safe
  actions:
    - text: Get Started
      link: /guide/getting-started
      theme: brand
    - text: API Reference
      link: /api/chat-completions
      theme: alt
    - text: GitHub
      link: https://github.com/Roy-Jin/yiiy-api
      theme: alt
features:
  - title: OpenAI-Compatible
    details: Drop-in compatible with OpenAI chat completions API. Supports streaming and non-streaming responses.
  - title: Multi-Model Proxy
    details: Configure multiple upstream AI providers. Route requests to different models with a single endpoint.
  - title: Admin Panel
    details: Web-based management UI for configurations, model management, and KV storage. No redeployment needed.
  - title: API Key Control
    details: Global API key verification with per-model key requirement. Secure your gateway with flexible auth.
  - title: Maintenance Mode
    details: Toggle maintenance mode with custom messages. Gracefully handle downtime without code changes.
  - title: Cloudflare Workers
    details: Deployed on Cloudflare's global network. Low latency, high availability, and zero cold starts.
---