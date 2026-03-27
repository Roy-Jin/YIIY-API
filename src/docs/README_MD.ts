export default `# YIIY API Gateway Documentation

Complete documentation for YIIY API Gateway - A powerful API proxy service built on Cloudflare Workers.

## Table of Contents

- [Overview](#overview)
- [Getting Started](#getting-started)
- [Authentication](#authentication)
- [API Endpoints](#api-endpoints)
- [Admin Panel](#admin-panel)
- [Configuration](#configuration)
- [Error Handling](#error-handling)
- [Best Practices](#best-practices)

---

## Overview

YIIY API Gateway is a high-performance API proxy that provides a unified interface for accessing multiple AI models through a single OpenAI-compatible API.

### Key Features

- **Multi-Provider Support**: Configure multiple AI model endpoints from different providers
- **OpenAI-Compatible**: Drop-in replacement for OpenAI API clients
- **Edge Performance**: Deployed on Cloudflare's global network
- **Dynamic Configuration**: Real-time model management without service restart
- **Streaming Support**: Real-time response streaming for chat completions
- **Built-in Admin Panel**: Web-based configuration management

### Architecture

\`\`\`
Client Application
       ↓
YIIY API Gateway (Cloudflare Workers)
       ↓
Upstream AI Providers (OpenAI, Anthropic, etc.)
\`\`\`

The gateway acts as an intelligent middleware that:
1. Receives requests from your applications
2. Resolves model configurations from KV storage
3. Forwards requests to configured upstream APIs
4. Returns responses transparently

---

## Getting Started

### Initial Setup

#### Step 1: Initialize the Service

First-time setup requires initialization of the KV storage:

\`\`\`bash
curl -X POST /admin/init -u root:passwd
\`\`\`

This creates default configuration with:
- Default admin credentials (\`root:passwd\`)
- Maintenance mode disabled
- Empty model configuration array

**⚠️ Important**: Change the default password immediately!

#### Step 2: Access Admin Panel

Navigate to \`/admin\` and login with default credentials:
- Username: \`root\`
- Password: \`passwd\`

#### Step 3: Update Credentials

In the admin panel SECURITY section:
1. Enter new username and password
2. Click "UPDATE CREDENTIALS"
3. Re-authenticate with new credentials

#### Step 4: Configure Your First Model

In the "ADD MODEL CONFIG" section:
- **Config Name**: \`gpt-4\` (identifier for API requests)
- **Model Name**: \`gpt-4-turbo-preview\` (actual model at provider)
- **API Endpoint**: \`https://api.openai.com/v1/chat/completions\`
- **API Key**: Your OpenAI API key

Click "DEPLOY CONFIG" and the model is ready to use.

#### Step 5: Test Your Configuration

\`\`\`bash
curl -X POST /api/v1/chat/completions \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "gpt-4",
    "messages": [{"role": "user", "content": "Hello!"}]
  }'
\`\`\`

### Quick Start Examples

#### JavaScript/Node.js

\`\`\`javascript
import OpenAI from 'openai';

const client = new OpenAI({
  baseURL: 'https://your-domain.com/api/v1',
  apiKey: 'not-needed'
});

const response = await client.chat.completions.create({
  model: 'gpt-4',
  messages: [{ role: 'user', content: 'Hello!' }]
});

console.log(response.choices[0].message.content);
\`\`\`

#### Python

\`\`\`python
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
\`\`\`

---

## Authentication

### API Endpoints

Public API endpoints (\`/api/v1/*\`) currently do not require authentication. The gateway handles authentication with upstream providers using configured API keys.

### Admin Endpoints

Admin endpoints (\`/admin/*\`) require HTTP Basic Authentication.

#### Authentication Format

\`\`\`bash
curl -u username:password /admin
\`\`\`

#### Default Credentials

After initialization:
- **Username**: \`root\`
- **Password**: \`passwd\`

**⚠️ Security Warning**: Change these immediately in production!

#### Multi-User Support

The \`BASIC_AUTH\` KV value supports multiple users separated by semicolons:

\`\`\`
user1:password1;user2:password2;admin:adminpass
\`\`\`

Update via admin panel or KV API:

\`\`\`bash
curl -X POST /admin/kv/BASIC_AUTH \\
  -u admin:current-password \\
  -H "Content-Type: application/json" \\
  -d '{"value": "alice:pass123;bob:pass456"}'
\`\`\`

---

## API Endpoints

### Base Endpoints

| Endpoint | Method | Description | Auth Required |
|----------|--------|-------------|---------------|
| \`/\` | GET | Service status page | No |
| \`/docs\` | GET | Main documentation | No |
| \`/docs/v1\` | GET | API v1 reference | No |
| \`/api/v1/chat/completions\` | POST | Chat completions | No |
| \`/admin\` | GET | Admin dashboard | Yes |
| \`/admin/init\` | POST | Initialize KV storage | Yes |
| \`/admin/kv\` | GET | List all KV keys | Yes |
| \`/admin/kv/{key}\` | GET | Get KV value | Yes |
| \`/admin/kv/{key}\` | POST/PUT | Set KV value | Yes |
| \`/admin/kv/{key}\` | DELETE | Delete KV key | Yes |

### Chat Completions API

See [API v1 Reference](/docs/v1) for detailed documentation.

---

## Admin Panel

The admin panel provides a web-based interface for managing the gateway configuration.

### Features

#### Security Management
- Update admin username and password
- Support for multiple admin users
- Secure credential storage in KV

#### System Mode Control
- Toggle maintenance mode on/off
- Customize maintenance message
- Maintenance affects \`/api/*\` and \`/docs/*\` only
- Admin panel remains accessible during maintenance

#### Model Configuration
- Add new model configurations
- View all configured models
- Enable/disable models without deletion
- Update model settings
- Delete model configurations

### Using the Admin Panel

#### Adding a Model

1. Scroll to "ADD MODEL CONFIG" section
2. Fill in the form:
   - **Config Name**: Identifier used in API requests (e.g., \`gpt-4\`, \`claude-3\`)
   - **Model Name**: Actual model name sent to provider
   - **API Endpoint**: Full URL to provider's chat completions endpoint
   - **API Key**: Your API key for the provider
3. Click "DEPLOY CONFIG"
4. Model appears in "ACTIVE MODELS" section

#### Managing Models

Each model card shows:
- Model name and status badge (ACTIVE/OFFLINE)
- Upstream model identifier
- API endpoint URL
- Masked API key

Actions available:
- **ACTIVATE/DEACTIVATE**: Toggle model availability
- **TERMINATE**: Permanently delete configuration

#### Enabling Maintenance Mode

1. Locate "SYSTEM MODE" section
2. Enter custom maintenance message (optional)
3. Click "ENABLE MAINTENANCE"
4. All API requests return 503 with your message
5. Click "DISABLE MAINTENANCE" to restore service

---

## Configuration

### Model Configuration Structure

Each model configuration is a JSON object:

\`\`\`json
{
  "name": "gpt-4",
  "model": "gpt-4-turbo-preview",
  "url": "https://api.openai.com/v1/chat/completions",
  "apiKey": "sk-...",
  "enabled": true
}
\`\`\`

#### Fields

- **name** (string, required): Identifier for API requests (case-insensitive)
- **model** (string, required): Actual model name sent to upstream API
- **url** (string, required): Full endpoint URL for chat completions
- **apiKey** (string, required): Authentication key for upstream service
- **enabled** (boolean, required): Whether model is active

### Configuration Examples

#### OpenAI GPT-4

\`\`\`json
{
  "name": "gpt-4",
  "model": "gpt-4-turbo-preview",
  "url": "https://api.openai.com/v1/chat/completions",
  "apiKey": "sk-proj-...",
  "enabled": true
}
\`\`\`

#### Anthropic Claude

\`\`\`json
{
  "name": "claude-3-opus",
  "model": "claude-3-opus-20240229",
  "url": "https://api.anthropic.com/v1/messages",
  "apiKey": "sk-ant-...",
  "enabled": true
}
\`\`\`

#### Azure OpenAI

\`\`\`json
{
  "name": "azure-gpt4",
  "model": "gpt-4",
  "url": "https://your-resource.openai.azure.com/openai/deployments/gpt-4/chat/completions?api-version=2024-02-15-preview",
  "apiKey": "your-azure-key",
  "enabled": true
}
\`\`\`

#### Self-Hosted (Ollama)

\`\`\`json
{
  "name": "llama2",
  "model": "llama2:latest",
  "url": "http://localhost:11434/v1/chat/completions",
  "apiKey": "not-needed",
  "enabled": true
}
\`\`\`

### Managing Configuration via API

#### Get All Models

\`\`\`bash
curl /admin/kv/AI_MODELS -u admin:password
\`\`\`

#### Update Models

\`\`\`bash
curl -X POST /admin/kv/AI_MODELS \\
  -u admin:password \\
  -H "Content-Type: application/json" \\
  -d '{"value": "[{...model configs...}]"}'
\`\`\`

#### List All KV Keys

\`\`\`bash
curl /admin/kv -u admin:password
\`\`\`

---

## Error Handling

### Error Response Format

All errors follow a consistent structure:

\`\`\`json
{
  "error": {
    "message": "Human-readable error description",
    "type": "error_type_identifier"
  }
}
\`\`\`

### Common Errors

#### 400 Bad Request - Missing Model Parameter

\`\`\`json
{
  "error": {
    "message": "Model parameter cannot be empty",
    "type": "invalid_request_error"
  }
}
\`\`\`

**Solution**: Include \`"model": "your-model-name"\` in request

#### 404 Not Found - Model Not Found

\`\`\`json
{
  "error": {
    "message": "Model gpt-5 not found or not enabled",
    "type": "invalid_request_error"
  }
}
\`\`\`

**Causes**:
- Model name doesn't match any configuration
- Model exists but \`enabled: false\`
- Typo in model name

**Solution**: Check configured models in admin panel

#### 500 Internal Server Error

\`\`\`json
{
  "error": {
    "message": "Internal server error",
    "type": "internal_error"
  }
}
\`\`\`

**Causes**: KV storage unavailable, invalid configuration, unexpected exception

#### 503 Service Unavailable - Maintenance Mode

\`\`\`html
<div align="center" style="color:brown;">
Service is currently under maintenance
</div>
\`\`\`

**Solution**: Wait for maintenance to complete

### Upstream Provider Errors

The gateway transparently forwards errors from upstream APIs with original status codes.

**Common upstream errors**:
- 401: Invalid API key
- 429: Rate limit exceeded
- 404: Model not available at provider

### Error Handling Best Practices

\`\`\`javascript
try {
  const response = await fetch('/api/v1/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: 'gpt-4',
      messages: [{ role: 'user', content: 'Hello' }]
    })
  });

  if (!response.ok) {
    const error = await response.json();
    
    if (response.status === 404) {
      console.error('Model not found:', error.error.message);
    } else if (response.status === 429) {
      console.error('Rate limited:', error.error.message);
    } else if (response.status === 503) {
      console.error('Service unavailable:', error.error.message);
    }
    
    throw new Error(error.error.message);
  }

  return await response.json();
  
} catch (error) {
  console.error('Request failed:', error);
}
\`\`\`

---

## Best Practices

### Model Configuration

#### Use Descriptive Names

\`\`\`json
// Good
{"name": "gpt-4-turbo", "model": "gpt-4-turbo-preview"}
{"name": "claude-opus", "model": "claude-3-opus-20240229"}

// Avoid
{"name": "model1", "model": "gpt-4"}
\`\`\`

#### Organize by Provider

\`\`\`json
{"name": "openai-gpt4", "model": "gpt-4"}
{"name": "openai-gpt35", "model": "gpt-3.5-turbo"}
{"name": "anthropic-opus", "model": "claude-3-opus"}
\`\`\`

#### Keep API Keys Secure

- Never commit API keys to version control
- Rotate keys regularly
- Use separate keys for development/production
- Monitor key usage in provider dashboards

### API Usage

#### Handle Errors Gracefully

Always implement proper error handling:
- Check response status codes
- Parse error messages
- Implement fallback logic
- Log errors for debugging

#### Use Streaming for Long Responses

\`\`\`javascript
const response = await fetch('/api/v1/chat/completions', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    model: 'gpt-4',
    messages: [{ role: 'user', content: 'Write a long story' }],
    stream: true
  })
});
\`\`\`

Benefits:
- Faster time-to-first-token
- Better user experience
- Lower memory usage

#### Set Appropriate Parameters

\`\`\`javascript
{
  "model": "gpt-4",
  "messages": [...],
  "temperature": 0.7,      // 0.0-1.0 for factual, 0.7-1.0 for creative
  "max_tokens": 500,       // Limit response length
  "top_p": 0.9,           // Nucleus sampling
  "frequency_penalty": 0,  // Reduce repetition
  "presence_penalty": 0    // Encourage topic diversity
}
\`\`\`

### Security

#### Protect Admin Credentials

- Use strong passwords (16+ characters)
- Change default credentials immediately
- Don't share credentials
- Use different credentials per environment

#### Monitor Access

- Regularly check admin panel for unexpected models
- Review KV storage for unauthorized changes
- Monitor Cloudflare Workers logs

---

## Support & Resources

### Documentation

- **Main Documentation**: [/docs](/docs)
- **API v1 Reference**: [/docs/v1](/docs/v1)
- **Service Status**: [/](/)

### Admin Access

- **Admin Panel**: [/admin](/admin)
- **Initialize Service**: \`POST /admin/init\`
- **KV Management**: \`/admin/kv/*\`

### External Resources

- **Hono Framework**: [https://hono.dev/](https://hono.dev/)
- **Cloudflare Workers**: [https://workers.cloudflare.com/](https://workers.cloudflare.com/)
- **OpenAI API Reference**: [https://platform.openai.com/docs/api-reference](https://platform.openai.com/docs/api-reference)

---

**Powered by Cloudflare Workers + Hono**
`;
