import { Hono } from "hono";
import marked from "../utils/marked";

import README_MD from "./README_MD"; 
import README_V1 from "../api/v1/README_MD";


const docs = new Hono(); 

docs.get("/", (c) => c.html(marked(README_MD)));
docs.get("/v1", (c) => c.html(marked(README_V1)));

export default docs;
