import { Hono } from "hono";
import { basicAuth } from "hono/basic-auth";

import panel from "./panel";
import init from "./init";
import kv from "./kv";

const admin = new Hono<{ Bindings: CloudflareBindings }>();

admin.use(basicAuth({
    verifyUser: async (u, p, c) => {
        let BASIC_AUTH = await c.env.KV.get("BASIC_AUTH");
        if (!BASIC_AUTH) BASIC_AUTH = `root:passwd`;
        const USERS = BASIC_AUTH.split(";");
        for (let i = 0; i < USERS.length; i++) {
            let [username, password] = USERS[i].split(":");
            [username, password] = [username.trim(), password.trim()];
            if (username.toLowerCase() === u.toLowerCase() && password === p) {
                return true;
            }
        }

        return false;
    },
}));

// GET          /admin                  → 管理首页
//
// POST         /admin/init             → 初始化KV
//
// GET          /admin/kv               → 获取所有键值对的名称
// GET          /admin/kv/list (ls)     → 获取所有键值对的名称
// GET          /admin/kv/{key}         → 获取键值对
// POST, PUT    /admin/kv/{key}         → 设置键值对
// DELETE       /admin/kv/{key}         → 删除键值对

admin.route("/", panel);
admin.route("/init", init);
admin.route("/kv", kv);

export default admin;
