# Chat Completions API

OpenAI-compatible chat completions endpoint. Supports both streaming and non-streaming responses.

## Endpoint

```
POST /v1/chat/completions
```

## Request Body

| Parameter | Type | Required | Description |
|---|---|---|---|
| `model` | `string` | Yes | Model identifier (e.g. `gpt-4o`) |
| `messages` | `array` | Yes | Array of message objects |
| `stream` | `boolean` | No | Enable streaming response (default: `false`) |
| `temperature` | `number` | No | Sampling temperature (0-2) |
| `max_tokens` | `number` | No | Maximum tokens to generate |
| `top_p` | `number` | No | Nucleus sampling parameter |
| `frequency_penalty` | `number` | No | Frequency penalty (-2 to 2) |
| `presence_penalty` | `number` | No | Presence penalty (-2 to 2) |
| `apiKey` | `string` | No | API key (alternative to Authorization header) |

Additional parameters are passed through to the upstream provider.

### Message Object

```json
{
  "role": "user",
  "content": "Hello!"
}
```

`role` can be `system`, `user`, or `assistant`.

## Examples

### Basic Request

```bash
curl -X POST https://your-domain/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [
      { "role": "user", "content": "Hello!" }
    ]
  }'
```

### With API Key

```bash
curl -X POST https://your-domain/v1/chat/completions \
  -H "Authorization: Bearer your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [
      { "role": "system", "content": "You are a helpful assistant." },
      { "role": "user", "content": "Explain quantum computing." }
    ]
  }'
```

### Streaming

```bash
curl -X POST https://your-domain/v1/chat/completions \
  -H "Authorization: Bearer your-api-key" \
  -H "Content-Type: application/json" \
  -d '{
    "model": "gpt-4o",
    "messages": [{ "role": "user", "content": "Count to 5." }],
    "stream": true
  }'
```

### Using JavaScript

```javascript
const response = await fetch("https://your-domain/v1/chat/completions", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "Authorization": "Bearer your-api-key"
  },
  body: JSON.stringify({
    model: "gpt-4o",
    messages: [{ role: "user", content: "Hello!" }]
  })
});

const data = await response.json();
console.log(data);
```

### Using Python

```python
import requests

response = requests.post(
    "https://your-domain/v1/chat/completions",
    headers={
        "Content-Type": "application/json",
        "Authorization": "Bearer your-api-key"
    },
    json={
        "model": "gpt-4o",
        "messages": [{"role": "user", "content": "Hello!"}]
    }
)

print(response.json())
```

## Response

### Non-streaming Response

```json
{
  "id": "chatcmpl-xxx",
  "object": "chat.completion",
  "created": 1749200000,
  "model": "gpt-4o",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Hello! How can I help you today?"
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 10,
    "completion_tokens": 9,
    "total_tokens": 19
  }
}
```

### Streaming Response (SSE format)

```
data: {"id":"chatcmpl-xxx","object":"chat.completion.chunk","created":1749200000,"model":"gpt-4o","choices":[{"index":0,"delta":{"role":"assistant"},"finish_reason":null}]}

data: {"id":"chatcmpl-xxx","object":"chat.completion.chunk","created":1749200000,"model":"gpt-4o","choices":[{"index":0,"delta":{"content":"Hello"},"finish_reason":null}]}

data: {"id":"chatcmpl-xxx","object":"chat.completion.chunk","created":1749200000,"model":"gpt-4o","choices":[{"index":0,"delta":{"content":"!"},"finish_reason":null}]}

data: [DONE]
```

## Error Responses

### Model Not Found

```json
{
  "error": {
    "message": "The model 'gpt-4o' does not exist or is currently unavailable.",
    "type": "invalid_request_error",
    "code": "model_not_found"
  }
}
```

### Invalid API Key

```json
{
  "error": {
    "message": "Invalid or missing API key provided.",
    "type": "authentication_error",
    "code": "invalid_api_key"
  }
}
```

### Missing Model Field

```json
{
  "error": {
    "message": "The 'model' field is required.",
    "type": "invalid_request_error",
    "code": "model_required"
  }
}
```

See [Error Codes](./errors) for a complete reference.