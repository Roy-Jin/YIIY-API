# Admin Panel

The admin panel is a web-based management interface for all configurations, protected by HTTP Basic Authentication.

Access it at `https://your-domain/admin/`.

## Pages

### Dashboard

The main dashboard provides:

- **System Status** - Overview of the API gateway
- **Quick Actions** - Initialize KV, toggle maintenance mode
- **KV Overview** - List of all stored keys

### Configuration

Manage core settings:

| Setting | KV Key | Description |
|---|---|---|
| Auth Credentials | `BASIC_AUTH` | Admin login credentials |
| API Key | `API_KEY` | Global API key for model access |
| Maintenance Mode | `MAINTENANCE_MODE` | Toggle on/off |
| Maintenance Message | `MAINTENANCE_MESSAGE` | Custom 503 message |

### AI Models

Add, edit, and delete model configurations:

- **Add Model** - Configure a new upstream AI provider
- **Edit Model** - Update existing model settings (endpoint, API key, etc.)
- **Toggle Status** - Enable/disable a model without deleting it
- **Delete Model** - Remove a model configuration permanently

### KV Storage

Raw key-value management for advanced users:

- **List Keys** - View all KV keys
- **View Value** - Inspect the value of any key
- **Edit Value** - Update key values directly
- **Delete Key** - Remove keys as needed

## Authentication

Default credentials: `root` / `passwd`

**Change the default password immediately after initialization** by updating the `BASIC_AUTH` KV key. You can set multiple users using semicolons:

```
admin:secure-password;root:another-password
```

## Health Check

```
GET /admin/ok
```

Returns a plain text `OK` response. Useful for monitoring and health checks. No authentication required.

## Initialize KV

Visit `/admin/init` to initialize KV storage with default values. This only needs to be done once. Subsequent calls are no-ops.

The following keys are created:

- `BASIC_AUTH` → `root:passwd`
- `MAINTENANCE_MODE` → (empty)
- `MAINTENANCE_MESSAGE` → `503 Service Unavailable`
- `AI_MODELS` → `[]`
- `API_KEY` → (empty)
- `INITED` → `true`