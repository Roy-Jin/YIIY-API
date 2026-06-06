import { Hono } from "hono";
import { cors } from "hono/cors";
import check_maintenance from "./middleware/maintenance";
import admin from "./admin";
import v1 from "./v1";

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
app.use("*", check_maintenance); // 检查维护模式

//------------
//   路由注册
//------------

app.get("/", (c) => c.redirect("/docs")); // ROOT -> docs
app.route("/v1", v1);
app.route("/api/v1" ,v1); //  V1 路由

app.all("*", (c) => c.notFound()); // 404

export default app;
