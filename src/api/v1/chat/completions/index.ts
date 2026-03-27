import { Hono } from "hono";
import { getModelByName, getModels } from "../../../../utils/models";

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
    [key: string]: any;
}

completions.post("/", async (c) => {
    try {
        const body: ChatCompletionRequest = await c.req.json();
        const { model, stream = false } = body;

        if (!model) {
            return c.json({ error: { message: "模型参数不能为空", type: "invalid_request_error" } }, 400);
        }

        // 从 KV 获取模型配置
        const modelConfig = await getModelByName(c.env.KV, model);
        if (!modelConfig) {
            return c.json({ error: { message: `模型 ${model} 未找到或未启用`, type: "invalid_request_error" } }, 404);
        }

        // 构建请求体，透传所有参数
        const requestBody = {
            ...body,
            model: modelConfig.model
        };

        // 发起请求到上游 API
        const response = await fetch(modelConfig.url, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${modelConfig.apiKey}`
            },
            body: JSON.stringify(requestBody)
        });

        // 透传状态码
        if (!response.ok) {
            const errorData = await response.json().catch(() => ({ error: { message: "上游 API 请求失败" } }));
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
                message: error instanceof Error ? error.message : "内部服务器错误",
                type: "internal_error" 
            } 
        }, 500);
    }
});

export default completions;