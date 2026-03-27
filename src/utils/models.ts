/**
 * AI 模型配置管理工具
 */

export interface ModelConfig {
    name: string;
    model: string;
    url: string;
    apiKey: string;
    enabled: boolean;
}

/**
 * 从 KV 获取所有模型配置
 */
export async function getModels(KV: KVNamespace): Promise<ModelConfig[]> {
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
export async function getEnabledModels(KV: KVNamespace): Promise<ModelConfig[]> {
    const models = await getModels(KV);
    const enabled = models.filter(model => model.enabled === true);
    console.log("Enabled models:", enabled);
    return enabled;
}

/**
 * 根据名称获取模型配置（不区分大小写）
 */
export async function getModelByName(KV: KVNamespace, name: string): Promise<ModelConfig | null> {
    const models = await getModels(KV);
    const searchName = name.trim().toLowerCase();
    
    console.log(`Searching for model: "${searchName}"`);
    console.log("Available models:", models.map(m => ({ name: m.name, enabled: m.enabled })));
    
    // 先尝试精确匹配（不区分大小写）
    let model = models.find(m => 
        m.name.trim().toLowerCase() === searchName && m.enabled === true
    );
    
    // 如果没找到，尝试不检查 enabled 状态
    if (!model) {
        model = models.find(m => m.name.trim().toLowerCase() === searchName);
        if (model && !model.enabled) {
            console.warn(`Model "${name}" found but is disabled`);
            return null;
        }
    }
    
    if (!model) {
        console.warn(`Model "${name}" not found. Available: ${models.map(m => m.name).join(", ")}`);
    } else {
        console.log(`Found model: ${model.name}`);
    }
    
    return model || null;
}

/**
 * 根据模型名称获取配置（不区分大小写）
 */
export async function getModelsByModelName(KV: KVNamespace, modelName: string): Promise<ModelConfig[]> {
    const models = await getModels(KV);
    const searchModel = modelName.trim().toLowerCase();
    
    const matched = models.filter(model => 
        model.model.trim().toLowerCase() === searchModel && model.enabled === true
    );
    
    console.log(`Found ${matched.length} models matching "${modelName}"`);
    return matched;
}
