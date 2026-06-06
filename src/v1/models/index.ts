import { Hono } from "hono";
import { getEnabledModels, getModelById } from "@/utils/models";

const models = new Hono<{ Bindings: CloudflareBindings }>();

/**
 * GET /v1/models
 * 返回可用模型列表（OpenAI 兼容格式）
 */
models.get("/", async (c) => {
    try {
        const modelConfigs = await getEnabledModels(c.env.KV);

        const data = modelConfigs.map((config) => ({
            id: config.id,
            object: "model",
            created: config.created ?? Math.floor(Date.now() / 1000),
            owned_by: config.title,
        }));

        return c.json({
            object: "list",
            data,
        });
    } catch (error) {
        console.error("Failed to get models list:", error);
        return c.json({
            object: "list",
            data: [],
        });
    }
});

/**
 * GET /v1/models/:id
 * 获取单个模型详情（OpenAI 兼容格式）
 */
models.get("/:id", async (c) => {
    try {
        const id = c.req.param("id");
        const modelConfig = await getModelById(c.env.KV, id);

        if (!modelConfig) {
            return c.json({
                error: {
                    message: `The model '${id}' does not exist or is currently unavailable.`,
                    type: "invalid_request_error",
                    code: "model_not_found",
                },
            }, 404);
        }

        return c.json({
            id: modelConfig.id,
            object: "model",
            created: modelConfig.created ?? Math.floor(Date.now() / 1000),
            owned_by: modelConfig.title,
        });
    } catch (error) {
        console.error("Failed to get model:", error);
        return c.json({
            error: {
                message: "An error occurred while retrieving the model.",
                type: "internal_error",
                code: "internal_error",
            },
        }, 500);
    }
});

export default models;