# Error Codes

The API uses a consistent error response format across all endpoints.

## Error Response Format

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable description of the error.",
    "type": "error_type",
    "details": {}
  }
}
```

| Field | Type | Description |
|---|---|---|
| `code` | `string` | Machine-readable error code |
| `message` | `string` | Human-readable error description |
| `type` | `string` | Error category |
| `details` | `object` | (optional) Additional debug information |

## Error Codes Reference

### Chat Completions Errors

| HTTP Code | Code | Type | Description |
|---|---|---|---|
| `400` | `model_required` | `invalid_request_error` | The `model` field was not provided in the request body |
| `404` | `model_not_found` | `invalid_request_error` | The specified model does not exist or is disabled |
| `401` | `invalid_api_key` | `authentication_error` | Invalid or missing API key for a model that requires it |
| `500` | `internal_error` | `internal_server_error` | An unexpected server error occurred |
| `502` | `upstream_request_failed` | `upstream_error` | The upstream AI provider returned an error |

### Admin API Errors

| HTTP Code | Code | Description |
|---|---|---|
| `400` | `BAD_REQUEST` | Missing required key or value in request |
| `401` | (Unauthorized) | Missing or invalid Basic Auth credentials |
| `404` | `NOT_FOUND` | The specified KV key does not exist |
| `500` | `INIT_ERROR` | Failed to initialize KV storage |

## Troubleshooting

### "The model 'xxx' does not exist"

1. Verify the model `id` in the `AI_MODELS` KV key
2. Check that the model is not `disabled: true`
3. Ensure KV has been initialized (`/admin/init`)

### "Invalid or missing API key"

1. Check that `API_KEY` is set in KV
2. Verify the `Authorization: Bearer <key>` header is correct
3. Or provide `apiKey` in the request body

### 401 on Admin API

1. Verify `BASIC_AUTH` is correctly formatted: `username:password`
2. For multiple users: `user1:pass1;user2:pass2`
3. Default is `root:passwd` (change immediately after initialization)

### Upstream API Errors

If the upstream provider returns an error (e.g. rate limit, quota exceeded), the error is passed through transparently. Check the upstream provider's status and your API key/usage limits.