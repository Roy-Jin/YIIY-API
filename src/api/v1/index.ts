import { Hono } from "hono";

import chat from "./chat";

const v1 = new Hono();

//-------------------
//    V1 API 管理类
//-------------------

v1.route("/chat", chat);

export default v1;
