import { Hono } from "hono";
import { cors } from "hono/cors";
import check_maintenance from "./middleware/maintenance";
import _ROOT from "./ROOT_MD";
import _404 from "./docs/404_MD";
import { createError } from "./utils/json_resp";

import marked from "./utils/marked";
import admin from "./admin";
import docs from "./docs";
import api from "./api";

const app = new Hono<{ Bindings: CloudflareBindings }>();

app.route("/admin", admin); // 管理类路由（最高优先级）

//--------------
//   中间件注册
//--------------

app.use(cors()); // CORS 跨域
app.use(
    "/favicon.ico",
    async (c) => { // 接口图标
        return c.redirect("https://rj-cloud.pages.dev/favicon.ico");
    },
);
app.use("/api/*", check_maintenance); // 检查维护模式
app.use("/docs/*", check_maintenance); // 检查维护模式

//------------
//   路由注册
//------------

app.get("/", (c) => c.html(marked(_ROOT))); // ROOT
app.route("/docs", docs); // API 文档
app.route("/api", api); //  API 路由

app.all("*", (c) => c.html(marked(_404), 404)); // 404

export default app;
