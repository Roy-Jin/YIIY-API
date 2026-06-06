import { Hono } from "hono";

import chat from "./chat";
import models from "./models";

const v1 = new Hono();

//-------------------
//    V1 API 管理类
//-------------------

v1.route("/chat", chat);
v1.route("/models", models);

export default v1;
