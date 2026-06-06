import { Hono } from "hono";
import { createError, createSuccess } from "../utils/json_resp";

const init = new Hono<{ Bindings: CloudflareBindings }>();

// ALL /admin/init                 → 初始化KV
init.all("/", async (c) => {
    const KV = c.env.KV;

    try {

        // 初始化 KV 存储
        const INITED = await KV.get("INITED");
        if (!INITED) {
            await KV.put("BASIC_AUTH", "root:passwd");
            await KV.put("MAINTENANCE_MODE", "");
            await KV.put("MAINTENANCE_MESSAGE", "503 Service Unavailable");
            
            // 初始化 AI 模型配置（空数组）
            await KV.put("AI_MODELS", "[]");
            // 初始化全局 API Key
            await KV.put("API_KEY", "");
            
            await KV.put("INITED", "true");
        }

        return c.json(createSuccess({
            message: "KV initialized successfully",
            kv_keys_set: [
                "BASIC_AUTH",
                "MAINTENANCE_MODE",
                "MAINTENANCE_MESSAGE",
                "AI_MODELS",
                "API_KEY",
            ],
        }));
    } catch (error: any) {
        return c.json(
            createError("INIT_ERROR", "Failed to initialize KV", {
                error: error.message,
            }),
            500,
        );
    }
});

export default init;
