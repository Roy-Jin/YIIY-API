# Admin API

All admin endpoints require **HTTP Basic Authentication** unless noted otherwise.

## Endpoints

### Health Check

```
ALL /admin/ok
```

Returns `OK` as plain text. No authentication required.

```bash
curl https://your-domain/admin/ok
# → OK
```

### Initialize KV

```
ALL /admin/init
```

Initializes KV storage with default values. Safe to call multiple times - only sets keys if `INITED` is not present.

**Response:**

```json
{
  "data": {
    "message": "KV initialized successfully",
    "kv_keys_set": [
      "BASIC_AUTH",
      "MAINTENANCE_MODE",
      "MAINTENANCE_MESSAGE",
      "AI_MODELS",
      "API_KEY"
    ]
  }
}
```

### List KV Keys

```
GET /admin/kv
GET /admin/kv/list
GET /admin/kv/ls
```

**Response:**

```json
{
  "data": {
    "keys": [
      { "name": "BASIC_AUTH", "expiration": null, "metadata": null },
      { "name": "AI_MODELS", "expiration": null, "metadata": null }
    ]
  }
}
```

### Get KV Value

```
GET /admin/kv/:key
```

**Response:**

```json
{
  "data": {
    "key": "AI_MODELS",
    "value": "[{\"id\":\"gpt-4o\",...}]"
  }
}
```

**Error (key not found):**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Key not found",
    "details": { "key": "nonexistent-key" }
  }
}
```

### Set KV Value

```
PUT /admin/kv/:key
POST /admin/kv/:key
```

**Request Body:**

```json
{
  "value": "new-value"
}
```

**Response:**

```json
{
  "data": {
    "key": "AI_MODELS",
    "value": "new-value"
  }
}
```

### Delete KV Key

```
DELETE /admin/kv/:key
```

**Response:**

```json
{
  "data": {
    "key": "AI_MODELS"
  }
}
```

## Response Format

All admin API responses use a standardized format:

**Success:**

```json
{ "data": { ... } }
```

**Error:**

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description",
    "details": { ... }
  }
}
```

## Status Codes

| Code | Description |
|---|---|
| `200` | Success |
| `400` | Bad request (missing key or value) |
| `401` | Unauthorized (invalid credentials) |
| `404` | Key not found |
| `500` | Internal server error |

## Authentication

Admin endpoints use HTTP Basic Authentication. Configure credentials via the `BASIC_AUTH` KV key.

```bash
curl -u root:passwd https://your-domain/admin/kv/list
```

Or with an Authorization header:

```bash
curl -H "Authorization: Basic cm9vdDpwYXNzd2Q=" https://your-domain/admin/kv/list
```