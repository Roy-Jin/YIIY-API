export default `# API v1 Reference

OpenAI-compatible API endpoints for chat completions.

## Endpoints

### Chat Completions

Create a chat completion using configured AI models.

**Endpoint**: \`POST /api/v1/chat/completions\`

**Content-Type**: \`application/json\`

## Request Format

### Basic Request

\`\`\`json
{
  "model": "gpt-4",
  "messages": [
    {
      "role": "system",
      "content": "You are a helpful assistant."
    },
    {
      "role": "user",
      "content": "Hello, how are you?"
    }
  ]
}
\`\`\`

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| \`model\` | string | ✅ Yes | Model identifier (configured in admin panel) |
| \`messages\` | array | ✅ Yes | Array of message objects |
| \`stream\` | boolean | ❌ No | Enable streaming responses (default: false) |
| \`temperature\` | number | ❌ No | Sampling temperature (0-2) |
| \`max_tokens\` | number | ❌ No | Maximum tokens to generate |
| \`top_p\` | number | ❌ No | Nucleus sampling parameter |
| \`frequency_penalty\` | number | ❌ No | Frequency penalty (-2.0 to 2.0) |
| \`presence_penalty\` | number | ❌ No | Presence penalty (-2.0 to 2.0) |

### Message Object

\`\`\`json
{
  "role": "user|assistant|system",
  "content": "Message content"
}
\`\`\`

**Roles**:
- \`system\`: System instructions for the model
- \`user\`: User messages
- \`assistant\`: Assistant responses (for conversation history)

## Response Format

### Non-Streaming Response

\`\`\`json
{
  "id": "chatcmpl-123",
  "object": "chat.completion",
  "created": 1677652288,
  "model": "gpt-4",
  "choices": [
    {
      "index": 0,
      "message": {
        "role": "assistant",
        "content": "Hello! I'm doing well, thank you."
      },
      "finish_reason": "stop"
    }
  ],
  "usage": {
    "prompt_tokens": 20,
    "completion_tokens": 18,
    "total_tokens": 38
  }
}
\`\`\`

### Streaming Response

When \`stream: true\`, responses are sent as Server-Sent Events (SSE):

\`\`\`
data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1677652288,"model":"gpt-4","choices":[{"index":0,"delta":{"role":"assistant","content":"Hello"},"finish_reason":null}]}

data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1677652288,"model":"gpt-4","choices":[{"index":0,"delta":{"content":"!"},"finish_reason":null}]}

data: {"id":"chatcmpl-123","object":"chat.completion.chunk","created":1677652288,"model":"gpt-4","choices":[{"index":0,"delta":{},"finish_reason":"stop"}]}

data: [DONE]
\`\`\`

## Examples

### cURL Example

**Non-Streaming Request**:
\`\`\`bash
curl -X POST /api/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "gpt-4",
    "messages": [
      {"role": "user", "content": "What is the capital of France?"}
    ],
    "temperature": 0.7,
    "max_tokens": 100
  }'
\`\`\`

**Streaming Request**:
\`\`\`bash
curl -X POST /api/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "gpt-4",
    "messages": [
      {"role": "user", "content": "Tell me a story"}
    ],
    "stream": true
  }'
\`\`\`


### JavaScript Example

**Using Fetch API**:
\`\`\`javascript
const response = await fetch('/api/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'gpt-4',
    messages: [
      { role: 'user', content: 'Hello!' }
    ],
    temperature: 0.7
  })
});

const data = await response.json();
console.log(data.choices[0].message.content);
\`\`\`

**Streaming with Fetch**:
\`\`\`javascript
const response = await fetch('/api/v1/chat/completions', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    model: 'gpt-4',
    messages: [{ role: 'user', content: 'Tell me a story' }],
    stream: true
  })
});

const reader = response.body.getReader();
const decoder = new TextDecoder();

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  
  const chunk = decoder.decode(value);
  const lines = chunk.split('\\n').filter(line => line.trim() !== '');
  
  for (const line of lines) {
    if (line.startsWith('data: ')) {
      const data = line.slice(6);
      if (data === '[DONE]') break;
      
      const parsed = JSON.parse(data);
      const content = parsed.choices[0]?.delta?.content || '';
      process.stdout.write(content);
    }
  }
}
\`\`\`

### Python Example

**Using OpenAI Library**:
\`\`\`python
from openai import OpenAI

client = OpenAI(
    base_url="https://your-domain.com/api/v1",
    api_key="not-needed"
)

response = client.chat.completions.create(
    model="gpt-4",
    messages=[
        {"role": "user", "content": "What is the meaning of life?"}
    ],
    temperature=0.7,
    max_tokens=150
)

print(response.choices[0].message.content)
\`\`\`

**Streaming with OpenAI Library**:
\`\`\`python
from openai import OpenAI

client = OpenAI(
    base_url="https://your-domain.com/api/v1",
    api_key="not-needed"
)

stream = client.chat.completions.create(
    model="gpt-4",
    messages=[{"role": "user", "content": "Tell me a joke"}],
    stream=True
)

for chunk in stream:
    if chunk.choices[0].delta.content:
        print(chunk.choices[0].delta.content, end="")
\`\`\`

### Node.js Example

**Using OpenAI SDK**:
\`\`\`javascript
import OpenAI from 'openai';

const openai = new OpenAI({
  baseURL: 'https://your-domain.com/api/v1',
  apiKey: 'not-needed'
});

const completion = await openai.chat.completions.create({
  model: 'gpt-4',
  messages: [
    { role: 'user', content: 'Explain quantum computing' }
  ],
  temperature: 0.7,
  max_tokens: 200
});

console.log(completion.choices[0].message.content);
\`\`\`

## Error Responses

### Model Not Found (404)

\`\`\`json
{
  "error": {
    "message": "Model gpt-5 not found or not enabled",
    "type": "invalid_request_error"
  }
}
\`\`\`

### Missing Model Parameter (400)

\`\`\`json
{
  "error": {
    "message": "Model parameter cannot be empty",
    "type": "invalid_request_error"
  }
}
\`\`\`

### Upstream API Error (varies)

The gateway transparently forwards upstream API errors:

\`\`\`json
{
  "error": {
    "message": "Rate limit exceeded",
    "type": "rate_limit_error",
    "code": "rate_limit_exceeded"
  }
}
\`\`\`

### Internal Server Error (500)

\`\`\`json
{
  "error": {
    "message": "Internal server error",
    "type": "internal_error"
  }
}
\`\`\`

## Model Configuration

Models must be configured through the [Admin Panel](/admin) before use.

**Example Configuration**:
- **Name**: \`gpt-4\` (used in API requests)
- **Model**: \`gpt-4-turbo-preview\` (sent to upstream)
- **URL**: \`https://api.openai.com/v1/chat/completions\`
- **API Key**: \`sk-...\`
- **Enabled**: ✅ Yes

## Parameter Pass-Through

All parameters in the request body are transparently forwarded to the upstream API, with the exception of the \`model\` parameter which is replaced with the configured upstream model name.

This allows you to use provider-specific parameters:
- OpenAI-specific: \`logprobs\`, \`top_logprobs\`, \`n\`, \`stop\`, etc.
- Anthropic-specific: \`system\`, \`stop_sequences\`, etc.
- Custom provider parameters

## Best Practices

1. **Model Names**: Use descriptive, consistent model names
2. **Error Handling**: Always handle both gateway and upstream errors
3. **Streaming**: Use streaming for long-form content
4. **Temperature**: Lower (0.1-0.5) for factual, higher (0.7-1.0) for creative
5. **Max Tokens**: Set appropriate limits to control costs

## Related Documentation

- [Main Documentation](/docs) - Overview and getting started
- [Admin Panel](/admin) - Model configuration interface

---

**API Version**: v1 | **Status**: ✅ Stable
`;
