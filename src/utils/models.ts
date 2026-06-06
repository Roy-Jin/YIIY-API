/**
 * AI 模型配置管理工具
 */

export interface ModelConfig {
    title?: string;
    id: string;
    created?: number;
    apiKeyRequired?: boolean;
    endpoint: {
        url: string;
        model: string;
        apiKey: string;
    };
    disabled?: boolean;
}

/**
 * 从 KV 获取所有模型配置
 */
export async function getAllModels(KV: KVNamespace): Promise<ModelConfig[]> {
    const modelsJson = await KV.get("AI_MODELS");
    if (!modelsJson) {
        console.warn("AI_MODELS not found in KV");
        return [];
    }
    try {
        const models = JSON.parse(modelsJson);
        console.log("Loaded models from KV:", models);
        return Array.isArray(models) ? models : [];
    } catch (error) {
        console.error("Failed to parse AI_MODELS:", error);
        return [];
    }
}

/**
 * 获取启用的模型配置
 */
export async function getEnabledModels(
    KV: KVNamespace,
): Promise<ModelConfig[]> {
    const models = await getAllModels(KV);
    return models.filter((model) => !model.disabled);
}

/**
 * 根据 ID 获取模型配置（仅返回启用的）
 */
export async function getModelById(
    KV: KVNamespace,
    id: string,
): Promise<ModelConfig | null> {
    const models = await getAllModels(KV);
    const searchId = id.trim();

    // 先尝试匹配且未禁用
    let model = models.find((m) => m.id.trim() === searchId && !m.disabled);

    // 如果没找到，检查是否存在但被禁用
    if (!model) {
        model = models.find((m) => m.id.trim() === searchId);
        if (model && model.disabled) {
            console.warn(`Model "${id}" found but is disabled`);
            return null;
        }
    }

    if (!model) {
        console.warn(
            `Model "${id}" not found. Available: ${
                models.map((m) => m.id).join(", ")
            }`,
        );
    }

    return model || null;
}

/**
 * 验证请求中的 API Key
 * 优先从 Authorization: Bearer <key> 提取，其次从请求体 apiKey 字段提取
 * 返回 true 表示验证通过，false 表示验证失败
 */
export async function verifyApiKey(
    KV: KVNamespace,
    authHeader: string | null,
    bodyApiKey?: string,
): Promise<boolean> {
    const globalApiKey = await KV.get("API_KEY");
    if (!globalApiKey) {
        console.warn("API_KEY not configured in KV");
        return false;
    }

    // 从 Authorization Header 提取
    let requestKey: string | undefined;
    if (authHeader) {
        const match = authHeader.match(/^Bearer\s+(.+)$/i);
        if (match) {
            requestKey = match[1].trim();
        }
    }

    // Header 没有则从请求体提取
    if (!requestKey && bodyApiKey) {
        requestKey = bodyApiKey.trim();
    }

    if (!requestKey) {
        return false;
    }

    return requestKey === globalApiKey;
}
