# Configuration

All configuration is stored in **Cloudflare KV**, managed through the admin panel or API. No redeployment is needed to change settings.

## KV Keys

| Key | Description | Default |
|---|---|---|
| `BASIC_AUTH` | Admin panel credentials, format: `user:pass;user2:pass2` | `root:passwd` |
| `API_KEY` | Global API key for model access verification | (empty) |
| `AI_MODELS` | JSON array of model configurations | `[]` |
| `MAINTENANCE_MODE` | Set to `on` to enable maintenance mode | (empty) |
| `MAINTENANCE_MESSAGE` | Custom message shown during maintenance | `503 Service Unavailable` |
| `INITED` | Set automatically after initializing KV | `true` |

## Model Configuration

Models are stored as a JSON array in the `AI_MODELS` KV key. Each model has the following structure:

```json
{
  "id": "gpt-4o",
  "title": "GPT-4o",
  "created": 1749200000,
  "apiKeyRequired": true,
  "endpoint": {
    "url": "https://api.openai.com/v1/chat/completions",
    "model": "gpt-4o",
    "apiKey": "sk-..."
  },
  "disabled": false
}
```

### Fields

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Model identifier used in API requests |
| `title` | `string` (optional) | Display name for the admin panel and API response |
| `created` | `number` (optional) | Unix timestamp (seconds) when the model was added; auto-set by admin panel |
| `apiKeyRequired` | `boolean` | Whether to verify API key on requests |
| `endpoint.url` | `string` | Upstream API endpoint URL |
| `endpoint.model` | `string` | Model name sent to the upstream provider |
| `endpoint.apiKey` | `string` | API key for the upstream provider |
| `disabled` | `boolean` | Disable this model without removing it |

### Example: Multiple Providers

```json
[
  {
    "id": "gpt-4o",
    "title": "GPT-4o",
    "apiKeyRequired": true,
    "endpoint": {
      "url": "https://api.openai.com/v1/chat/completions",
      "model": "gpt-4o",
      "apiKey": "sk-openai-key"
    },
    "disabled": false
  },
  {
    "id": "claude-sonnet",
    "title": "Claude Sonnet",
    "apiKeyRequired": false,
    "endpoint": {
      "url": "https://api.anthropic.com/v1/chat/completions",
      "model": "claude-sonnet-4-20250514",
      "apiKey": "sk-anthropic-key"
    },
    "disabled": false
  },
  {
    "id": "deepseek-chat",
    "title": "DeepSeek Chat",
    "apiKeyRequired": true,
    "endpoint": {
      "url": "https://api.deepseek.com/chat/completions",
      "model": "deepseek-chat",
      "apiKey": "sk-deepseek-key"
    },
    "disabled": true
  }
]
```

## Authentication

### Admin Authentication

The admin panel is protected by **HTTP Basic Authentication**, configured via the `BASIC_AUTH` KV key.

Format: `username:password` (single user) or `username1:password1;username2:password2` (multiple users).

### API Key Authentication (optional)

You can set a global `API_KEY` in KV. When a model has `apiKeyRequired: true`, requests must include:

```bash
# Via Authorization header
curl -H "Authorization: Bearer your-api-key" ...

# Or via request body
curl -d '{"apiKey": "your-api-key", ...}'
```

## Maintenance Mode

Set `MAINTENANCE_MODE` to any non-empty value (e.g. `on`) to enable. All API routes will return a 503 status with the configured `MAINTENANCE_MESSAGE`.

To disable, set `MAINTENANCE_MODE` to an empty string.