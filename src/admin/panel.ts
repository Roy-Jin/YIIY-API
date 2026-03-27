import { Hono } from "hono";

const panel = new Hono<{ Bindings: CloudflareBindings }>();

interface ModelConfig {
    name: string;
    model: string;
    url: string;
    apiKey: string;
    enabled: boolean;
}

panel.get("/", async (c) => {
    const authHeader = c.req.header("Authorization");
    let username = "Admin";

    if (authHeader && authHeader.startsWith("Basic ")) {
        try {
            const base64Credentials = authHeader.slice(6);
            const credentials = atob(base64Credentials);
            const [user] = credentials.split(":");
            if (user) {
                username = user.trim().toLowerCase();
            }
        } catch (e) {
            // Keep default username
        }
    }

    const KV = c.env.KV;
    const modelsJson = await KV.get("AI_MODELS");
    const models: ModelConfig[] = modelsJson ? JSON.parse(modelsJson) : [];
    const maintenanceMode = await KV.get("MAINTENANCE_MODE");
    const isMaintenanceMode = maintenanceMode === "true";

    return c.html(`<!DOCTYPE html>
<html lang="zh-CN">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>NEURAL CONTROL PANEL</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        
        :root {
            --neon-cyan: #00f0ff;
            --neon-magenta: #ff00ff;
            --neon-yellow: #ffff00;
            --neon-green: #00ff88;
            --dark-bg: #0a0e1a;
            --darker-bg: #050810;
            --panel-bg: rgba(15, 20, 35, 0.85);
            --glass-bg: rgba(20, 25, 45, 0.6);
            --border-glow: rgba(0, 240, 255, 0.3);
            --text-primary: #e0f0ff;
            --text-secondary: #8fa5c0;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Microsoft YaHei', sans-serif;
            background: var(--darker-bg);
            color: var(--text-primary);
            min-height: 100vh;
            position: relative;
            overflow-x: hidden;
        }
        
        body::before {
            content: '';
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: radial-gradient(circle at 20% 50%, rgba(0, 240, 255, 0.08) 0%, transparent 50%),
                        radial-gradient(circle at 80% 80%, rgba(255, 0, 255, 0.08) 0%, transparent 50%);
            pointer-events: none;
            z-index: 0;
        }
        
        .scan-line {
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 2px;
            background: linear-gradient(90deg, transparent, var(--neon-cyan), transparent);
            animation: scan 4s linear infinite;
            opacity: 0.3;
            z-index: 1;
            pointer-events: none;
        }
        
        @keyframes scan {
            0% { transform: translateY(0); }
            100% { transform: translateY(100vh); }
        }
        
        .container {
            max-width: 1600px;
            margin: 0 auto;
            padding: 40px 20px;
            position: relative;
            z-index: 2;
        }
        
        .header {
            background: var(--panel-bg);
            padding: 40px 50px;
            border: 2px solid var(--border-glow);
            box-shadow: 0 0 30px rgba(0, 240, 255, 0.2), inset 0 0 30px rgba(0, 240, 255, 0.05);
            margin-bottom: 30px;
            position: relative;
            overflow: hidden;
            clip-path: polygon(0 0, 100% 0, 100% calc(100% - 20px), calc(100% - 20px) 100%, 0 100%);
        }
        
        .header::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(0, 240, 255, 0.1), transparent);
            animation: shimmer 3s infinite;
        }
        
        @keyframes shimmer {
            0% { left: -100%; }
            100% { left: 100%; }
        }
        
        .header h1 {
            font-family: 'Courier New', 'Consolas', monospace;
            font-size: 42px;
            font-weight: 900;
            letter-spacing: 4px;
            text-transform: uppercase;
            background: linear-gradient(135deg, var(--neon-cyan), var(--neon-magenta), var(--neon-yellow));
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            margin-bottom: 15px;
            position: relative;
        }
        
        .header-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
            flex-wrap: wrap;
            gap: 20px;
        }
        
        .welcome {
            font-size: 18px;
            color: var(--text-secondary);
            font-weight: 500;
            letter-spacing: 1px;
        }
        
        .welcome span {
            color: var(--neon-cyan);
            font-weight: 700;
            text-shadow: 0 0 10px var(--neon-cyan);
        }
        
        .status-indicator {
            display: flex;
            align-items: center;
            gap: 12px;
            padding: 10px 20px;
            background: var(--glass-bg);
            border: 1px solid;
            font-size: 14px;
            font-weight: 700;
            letter-spacing: 2px;
            text-transform: uppercase;
            clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
        }
        
        .status-indicator.online {
            border-color: var(--neon-green);
            color: var(--neon-green);
            box-shadow: 0 0 20px rgba(0, 255, 136, 0.3);
        }
        
        .status-indicator.maintenance {
            border-color: var(--neon-yellow);
            color: var(--neon-yellow);
            box-shadow: 0 0 20px rgba(255, 255, 0, 0.3);
        }
        
        .status-dot {
            width: 10px;
            height: 10px;
            border-radius: 50%;
            background: currentColor;
            box-shadow: 0 0 10px currentColor;
            animation: pulse-glow 2s infinite;
        }
        
        @keyframes pulse-glow {
            0%, 100% { opacity: 1; transform: scale(1); }
            50% { opacity: 0.6; transform: scale(1.2); }
        }
        
        .grid-2 {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
            gap: 30px;
            margin-bottom: 30px;
        }
        
        .card {
            background: var(--panel-bg);
            padding: 35px;
            border: 2px solid var(--border-glow);
            box-shadow: 0 0 20px rgba(0, 240, 255, 0.15), inset 0 0 20px rgba(0, 240, 255, 0.03);
            position: relative;
            overflow: hidden;
            clip-path: polygon(15px 0, 100% 0, 100% calc(100% - 15px), calc(100% - 15px) 100%, 0 100%, 0 15px);
            transition: all 0.3s;
        }
        
        .card:hover {
            border-color: var(--neon-cyan);
            box-shadow: 0 0 40px rgba(0, 240, 255, 0.3), inset 0 0 30px rgba(0, 240, 255, 0.05);
            transform: translateY(-5px);
        }
        
        .card h2 {
            font-family: 'Courier New', 'Consolas', monospace;
            font-size: 24px;
            font-weight: 700;
            color: var(--neon-cyan);
            margin-bottom: 25px;
            padding-bottom: 15px;
            border-bottom: 2px solid var(--neon-cyan);
            text-transform: uppercase;
            letter-spacing: 2px;
            text-shadow: 0 0 10px var(--neon-cyan);
        }
        
        .form-group {
            margin-bottom: 20px;
        }
        
        .form-group label {
            display: block;
            margin-bottom: 10px;
            color: var(--text-secondary);
            font-weight: 600;
            font-size: 14px;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .form-group input, .form-group textarea {
            width: 100%;
            padding: 14px 18px;
            background: rgba(10, 15, 30, 0.8);
            border: 2px solid rgba(0, 240, 255, 0.2);
            color: var(--text-primary);
            font-size: 15px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
            font-weight: 500;
            transition: all 0.3s;
            clip-path: polygon(8px 0, 100% 0, 100% calc(100% - 8px), calc(100% - 8px) 100%, 0 100%, 0 8px);
        }
        
        .form-group input:focus, .form-group textarea:focus {
            outline: none;
            border-color: var(--neon-cyan);
            box-shadow: 0 0 15px rgba(0, 240, 255, 0.3), inset 0 0 10px rgba(0, 240, 255, 0.1);
        }
        
        .form-row {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
        }
        
        .btn {
            padding: 14px 30px;
            border: 2px solid;
            font-size: 14px;
            font-weight: 700;
            cursor: pointer;
            transition: all 0.3s;
            display: inline-flex;
            align-items: center;
            gap: 10px;
            justify-content: center;
            text-transform: uppercase;
            letter-spacing: 2px;
            font-family: 'Courier New', 'Consolas', monospace;
            position: relative;
            overflow: hidden;
            clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
        }
        
        .btn::before {
            content: '';
            position: absolute;
            top: 50%;
            left: 50%;
            width: 0;
            height: 0;
            background: rgba(255, 255, 255, 0.1);
            border-radius: 50%;
            transform: translate(-50%, -50%);
            transition: width 0.6s, height 0.6s;
        }
        
        .btn:hover::before {
            width: 300px;
            height: 300px;
        }
        
        .btn:disabled {
            opacity: 0.4;
            cursor: not-allowed;
        }
        
        .btn-primary {
            background: rgba(0, 240, 255, 0.1);
            border-color: var(--neon-cyan);
            color: var(--neon-cyan);
        }
        
        .btn-primary:hover:not(:disabled) {
            background: var(--neon-cyan);
            color: var(--darker-bg);
            box-shadow: 0 0 30px var(--neon-cyan);
            transform: translateY(-3px);
        }
        
        .btn-danger {
            background: rgba(255, 0, 100, 0.1);
            border-color: #ff0064;
            color: #ff0064;
        }
        
        .btn-danger:hover:not(:disabled) {
            background: #ff0064;
            color: white;
            box-shadow: 0 0 30px #ff0064;
            transform: translateY(-3px);
        }
        
        .btn-success {
            background: rgba(0, 255, 136, 0.1);
            border-color: var(--neon-green);
            color: var(--neon-green);
        }
        
        .btn-success:hover:not(:disabled) {
            background: var(--neon-green);
            color: var(--darker-bg);
            box-shadow: 0 0 30px var(--neon-green);
            transform: translateY(-3px);
        }
        
        .btn-warning {
            background: rgba(255, 255, 0, 0.1);
            border-color: var(--neon-yellow);
            color: var(--neon-yellow);
        }
        
        .btn-warning:hover:not(:disabled) {
            background: var(--neon-yellow);
            color: var(--darker-bg);
            box-shadow: 0 0 30px var(--neon-yellow);
            transform: translateY(-3px);
        }
        
        .model-item {
            background: rgba(10, 15, 30, 0.6);
            padding: 25px;
            margin-bottom: 20px;
            border: 2px solid rgba(0, 240, 255, 0.2);
            border-left: 4px solid var(--neon-cyan);
            transition: all 0.3s;
            clip-path: polygon(12px 0, 100% 0, 100% calc(100% - 12px), calc(100% - 12px) 100%, 0 100%, 0 12px);
        }
        
        .model-item:hover {
            border-color: var(--neon-cyan);
            box-shadow: 0 0 25px rgba(0, 240, 255, 0.2);
            transform: translateX(5px);
        }
        
        .model-item.disabled {
            opacity: 0.5;
            border-left-color: var(--text-secondary);
        }
        
        .model-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 15px;
            flex-wrap: wrap;
            gap: 15px;
        }
        
        .model-name {
            font-size: 20px;
            font-weight: 700;
            color: var(--neon-cyan);
            font-family: 'Courier New', 'Consolas', monospace;
            text-shadow: 0 0 10px var(--neon-cyan);
        }
        
        .model-badge {
            display: inline-block;
            padding: 6px 14px;
            background: rgba(255, 0, 255, 0.2);
            border: 1px solid var(--neon-magenta);
            color: var(--neon-magenta);
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 1px;
            text-transform: uppercase;
            clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px);
        }
        
        .model-info {
            color: var(--text-secondary);
            font-size: 14px;
            margin-bottom: 15px;
            font-family: 'Courier New', monospace;
            line-height: 1.8;
        }
        
        .model-actions {
            display: flex;
            gap: 12px;
            flex-wrap: wrap;
        }
        
        .model-actions .btn {
            padding: 10px 20px;
            font-size: 12px;
        }
        
        .status-badge {
            display: inline-block;
            padding: 6px 14px;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: 1px;
            text-transform: uppercase;
            border: 1px solid;
            clip-path: polygon(6px 0, 100% 0, 100% calc(100% - 6px), calc(100% - 6px) 100%, 0 100%, 0 6px);
        }
        
        .status-enabled {
            background: rgba(0, 255, 136, 0.2);
            color: var(--neon-green);
            border-color: var(--neon-green);
            box-shadow: 0 0 10px rgba(0, 255, 136, 0.3);
        }
        
        .status-disabled {
            background: rgba(255, 0, 100, 0.2);
            color: #ff0064;
            border-color: #ff0064;
        }
        
        .alert {
            padding: 18px 25px;
            margin-bottom: 25px;
            display: flex;
            align-items: center;
            gap: 15px;
            font-weight: 600;
            font-size: 15px;
            border: 2px solid;
            animation: slideIn 0.4s ease-out;
            clip-path: polygon(10px 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%, 0 10px);
        }
        
        @keyframes slideIn {
            from { transform: translateY(-30px); opacity: 0; }
            to { transform: translateY(0); opacity: 1; }
        }
        
        .alert-success {
            background: rgba(0, 255, 136, 0.1);
            color: var(--neon-green);
            border-color: var(--neon-green);
            box-shadow: 0 0 20px rgba(0, 255, 136, 0.2);
        }
        
        .alert-error {
            background: rgba(255, 0, 100, 0.1);
            color: #ff0064;
            border-color: #ff0064;
            box-shadow: 0 0 20px rgba(255, 0, 100, 0.2);
        }
        
        .hidden {
            display: none;
        }
        
        .empty-state {
            text-align: center;
            padding: 80px 20px;
            color: var(--text-secondary);
        }
        
        .empty-state-icon {
            font-size: 80px;
            margin-bottom: 20px;
            opacity: 0.3;
        }
        
        @media (max-width: 768px) {
            .form-row { grid-template-columns: 1fr; }
            .grid-2 { grid-template-columns: 1fr; }
            .header h1 { font-size: 28px; }
            .model-actions { width: 100%; }
            .model-actions .btn { flex: 1; }
        }
    </style>
</head>
<body>
    <div class="scan-line"></div>
    <div class="container">
        <div class="header">
            <h1>◢ NEURAL CONTROL ◣</h1>
            <div class="header-info">
                <p class="welcome">OPERATOR: <span>${username.toUpperCase()}</span></p>
                <div class="status-indicator ${isMaintenanceMode ? 'maintenance' : 'online'}">
                    <span class="status-dot"></span>
                    ${isMaintenanceMode ? 'MAINTENANCE' : 'ONLINE'}
                </div>
            </div>
        </div>

        <div id="alert" class="alert hidden"></div>

        <div class="grid-2">
            <div class="card">
                <h2>◢ SECURITY ◣</h2>
                <form id="passwordForm">
                    <div class="form-group">
                        <label>▸ USERNAME</label>
                        <input type="text" name="username" autocomplete="username" placeholder="Enter new username" required>
                    </div>
                    <div class="form-group">
                        <label>▸ PASSWORD</label>
                        <input type="password" name="password" autocomplete="new-password" placeholder="Enter new password" required>
                    </div>
                    <button type="submit" class="btn btn-primary">UPDATE CREDENTIALS</button>
                </form>
            </div>

            <div class="card">
                <h2>◢ SYSTEM MODE ◣</h2>
                <p style="color: var(--text-secondary); margin-bottom: 20px; font-size: 14px;">
                    Enable maintenance mode to block all API requests
                </p>
                <div class="form-group">
                    <label>▸ MAINTENANCE MESSAGE</label>
                    <textarea name="maintenanceMessage" rows="3" placeholder="503 Service Unavailable" id="maintenanceMessage"></textarea>
                </div>
                <button type="button" class="btn btn-${isMaintenanceMode ? 'success' : 'warning'}" onclick="toggleMaintenance()">
                    ${isMaintenanceMode ? 'DISABLE MAINTENANCE' : 'ENABLE MAINTENANCE'}
                </button>
            </div>
        </div>

        <div class="card">
            <h2>◢ ADD MODEL CONFIG ◣</h2>
            <form id="addModelForm">
                <div class="form-row">
                    <div class="form-group">
                        <label>▸ CONFIG NAME</label>
                        <input type="text" name="name" autocomplete="off" placeholder="e.g., OpenAI-GPT4" required>
                    </div>
                    <div class="form-group">
                        <label>▸ MODEL NAME</label>
                        <input type="text" name="model" autocomplete="off" placeholder="e.g., gpt-4-turbo" required>
                    </div>
                </div>
                <div class="form-group">
                    <label>▸ API ENDPOINT</label>
                    <input type="url" name="url" autocomplete="url" placeholder="https://api.openai.com/v1" required>
                </div>
                <div class="form-group">
                    <label>▸ API KEY</label>
                    <input type="password" name="apiKey" autocomplete="off" placeholder="sk-..." required>
                </div>
                <button type="submit" class="btn btn-primary">DEPLOY CONFIG</button>
            </form>
        </div>

        <div class="card">
            <h2>◢ ACTIVE MODELS [${models.length}] ◣</h2>
            <div class="models-list">
                ${models.length === 0 ? 
                    '<div class="empty-state"><div class="empty-state-icon">◢◣</div><p>NO MODELS CONFIGURED<br>DEPLOY YOUR FIRST CONFIG</p></div>' : 
                    models.map((model, index) => `
                    <div class="model-item ${model.enabled ? '' : 'disabled'}">
                        <div class="model-header">
                            <div>
                                <span class="model-name">${model.name}</span>
                                <span class="status-badge ${model.enabled ? 'status-enabled' : 'status-disabled'}">
                                    ${model.enabled ? '◢ ACTIVE' : '◣ OFFLINE'}
                                </span>
                            </div>
                            <span class="model-badge">${model.model}</span>
                        </div>
                        <div class="model-info">
                            <strong>ENDPOINT:</strong> ${model.url}<br>
                            <strong>API KEY:</strong> ${model.apiKey.substring(0, 12)}${'*'.repeat(20)}
                        </div>
                        <div class="model-actions">
                            <button class="btn btn-${model.enabled ? 'warning' : 'success'}" onclick="toggleModel(${index})">
                                ${model.enabled ? 'DEACTIVATE' : 'ACTIVATE'}
                            </button>
                            <button class="btn btn-danger" onclick="deleteModel(${index})">TERMINATE</button>
                        </div>
                    </div>
                `).join('')}
            </div>
        </div>
    </div>

    <script>
        document.addEventListener('DOMContentLoaded', async () => {
            const message = await fetch('/admin/kv/MAINTENANCE_MESSAGE')
                .then(r => r.json())
                .then(d => d.data?.value || '503 Service Unavailable')
                .catch(() => '503 Service Unavailable');
            document.getElementById('maintenanceMessage').value = message;
        });

        function showAlert(message, type = 'success') {
            const alert = document.getElementById('alert');
            alert.className = 'alert alert-' + type;
            alert.innerHTML = (type === 'success' ? '◢ ' : '◣ ') + message;
            alert.classList.remove('hidden');
            setTimeout(() => alert.classList.add('hidden'), 3000);
        }

        document.getElementById('passwordForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const username = formData.get('username');
            const password = formData.get('password');
            const basicAuth = username + ':' + password;

            try {
                const response = await fetch('/admin/kv/BASIC_AUTH', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ value: basicAuth })
                });

                if (response.ok) {
                    showAlert('CREDENTIALS UPDATED - RE-AUTHENTICATION REQUIRED', 'success');
                    setTimeout(() => window.location.href = '/admin', 2000);
                } else {
                    showAlert('UPDATE FAILED - TRY AGAIN', 'error');
                }
            } catch (error) {
                showAlert('NETWORK ERROR: ' + error.message, 'error');
            }
        });

        async function toggleMaintenance() {
            const isCurrentlyMaintenance = ${isMaintenanceMode};
            const newMode = !isCurrentlyMaintenance;
            const message = document.getElementById('maintenanceMessage').value;

            try {
                const modeResponse = await fetch('/admin/kv/MAINTENANCE_MODE', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ value: newMode ? 'true' : '' })
                });

                const messageResponse = await fetch('/admin/kv/MAINTENANCE_MESSAGE', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ value: message })
                });

                if (modeResponse.ok && messageResponse.ok) {
                    showAlert(newMode ? 'MAINTENANCE MODE ACTIVATED' : 'MAINTENANCE MODE DEACTIVATED', 'success');
                    setTimeout(() => location.reload(), 1000);
                } else {
                    showAlert('OPERATION FAILED', 'error');
                }
            } catch (error) {
                showAlert('NETWORK ERROR: ' + error.message, 'error');
            }
        }

        document.getElementById('addModelForm').addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(e.target);
            const model = {
                name: formData.get('name'),
                model: formData.get('model'),
                url: formData.get('url'),
                apiKey: formData.get('apiKey'),
                enabled: true
            };

            try {
                const response = await fetch('/admin/kv/AI_MODELS', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ value: JSON.stringify([...${JSON.stringify(models)}, model]) })
                });

                if (response.ok) {
                    showAlert('MODEL CONFIG DEPLOYED SUCCESSFULLY', 'success');
                    setTimeout(() => location.reload(), 1000);
                } else {
                    showAlert('DEPLOYMENT FAILED', 'error');
                }
            } catch (error) {
                showAlert('NETWORK ERROR: ' + error.message, 'error');
            }
        });

        async function toggleModel(index) {
            const models = ${JSON.stringify(models)};
            models[index].enabled = !models[index].enabled;

            try {
                const response = await fetch('/admin/kv/AI_MODELS', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ value: JSON.stringify(models) })
                });

                if (response.ok) {
                    showAlert('MODEL STATUS UPDATED', 'success');
                    setTimeout(() => location.reload(), 1000);
                } else {
                    showAlert('UPDATE FAILED', 'error');
                }
            } catch (error) {
                showAlert('NETWORK ERROR: ' + error.message, 'error');
            }
        }

        async function deleteModel(index) {
            if (!confirm('TERMINATE THIS MODEL CONFIG?')) return;

            const models = ${JSON.stringify(models)};
            models.splice(index, 1);

            try {
                const response = await fetch('/admin/kv/AI_MODELS', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ value: JSON.stringify(models) })
                });

                if (response.ok) {
                    showAlert('MODEL CONFIG TERMINATED', 'success');
                    setTimeout(() => location.reload(), 1000);
                } else {
                    showAlert('TERMINATION FAILED', 'error');
                }
            } catch (error) {
                showAlert('NETWORK ERROR: ' + error.message, 'error');
            }
        }
    </script>
</body>
</html>
    `);
});

export default panel;
