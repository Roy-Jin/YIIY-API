# Models API

OpenAI-compatible models list endpoint. Returns available models configured in the system.

## Endpoints

### List Models

```
GET /v1/models
```

Returns a list of all enabled models.

**Response:**

```json
{
  "object": "list",
  "data": [
    {
      "id": "gpt-4o",
      "object": "model",
      "created": 1749200000,
      "owned_by": "GPT-4o"
    },
    {
      "id": "claude-sonnet",
      "object": "model",
      "created": 1749200000,
      "owned_by": "Claude Sonnet"
    }
  ]
}
```

### Retrieve Model

```
GET /v1/models/:id
```

Returns details for a specific model.

**Response:**

```json
{
  "id": "gpt-4o",
  "object": "model",
  "created": 1749200000,
  "owned_by": "GPT-4o"
}
```

**Error (model not found):**

```json
{
  "error": {
    "message": "The model 'gpt-4o' does not exist or is currently unavailable.",
    "type": "invalid_request_error",
    "code": "model_not_found"
  }
}
```

## Examples

### List all models

```bash
curl https://your-domain/v1/models
```

### Get a specific model

```bash
curl https://your-domain/v1/models/gpt-4o
```

## Response Fields

| Field | Type | Description |
|---|---|---|
| `id` | `string` | Model identifier used in chat completions |
| `object` | `string` | Always `"model"` |
| `created` | `number` | Unix timestamp when the model was added |
| `owned_by` | `string` | Display name of the model |

## Notes

- Only **enabled** models (where `disabled: false`) are returned.
- Models are retrieved from KV storage. Changes made via the admin panel take effect immediately.
- The `created` timestamp is automatically set when a model is added through the admin panel.