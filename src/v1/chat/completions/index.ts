import { Hono } from "hono";
import { getModelById, verifyApiKey } from "@/utils/models";

const completions = new Hono<{ Bindings: CloudflareBindings }>();

interface ChatCompletionRequest {
    model: string;
    messages: Array<{
        role: string;
        content: string;
    }>;
    stream?: boolean;
    temperature?: number;
    max_tokens?: number;
    top_p?: number;
    frequency_penalty?: number;
    presence_penalty?: number;
    apiKey?: string;
    [key: string]: any;
}

completions.post("/", async (c) => {
    try {
        const body: ChatCompletionRequest = await c.req.json();
        const { model, stream = false } = body;

        if (!model) {
            return c.json({
                error: {
                    message: "The 'model' field is required.",
                    type: "invalid_request_error",
                    code: "model_required"
                }
            }, 400);
        }

        // 从 KV 获取模型配置
        const modelConfig = await getModelById(c.env.KV, model);
        if (!modelConfig) {
            return c.json({
                error: {
                    message: `The model '${model}' does not exist or is currently unavailable.`,
                    type: "invalid_request_error",
                    code: "model_not_found"
                }
            }, 404);
        }

        // 如果模型要求 API Key 验证
        if (modelConfig.apiKeyRequired) {
            const authHeader = c.req.header("Authorization");
            const isValid = await verifyApiKey(c.env.KV, authHeader || null, body.apiKey);
            if (!isValid) {
                return c.json({
                    error: {
                        message: "Invalid or missing API key provided.",
                        type: "authentication_error",
                        code: "invalid_api_key"
                    }
                }, 401);
            }
        }

        // 构建请求体，透传所有参数
        const requestBody = {
            ...body,
            model: modelConfig.endpoint.model
        };

        // 发起请求到上游 API
        const response = await fetch(modelConfig.endpoint.url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${modelConfig.endpoint.apiKey}`
            },
            body: JSON.stringify(requestBody)
        });

        // 透传状态码
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({
                error: {
                    message: "An upstream API error occurred.",
                    type: "upstream_error",
                    code: "upstream_request_failed"
                }
            }));
            return c.json(errorData, response.status as any);
        }

        // 流式响应
        if (stream) {
            return new Response(response.body, {
                headers: {
                    "Content-Type": "text/event-stream",
                    "Cache-Control": "no-cache",
                    "Connection": "keep-alive"
                }
            });
        }

        // 非流式响应
        const data = await response.json();
        return c.json(data);

    } catch (error) {
        console.error("Chat completions error:", error);
        return c.json({
            error: {
                message: error instanceof Error ? error.message : "An internal server error occurred.",
                type: "internal_server_error",
                code: "internal_error"
            }
        }, 500);
    }
});

export default completions;