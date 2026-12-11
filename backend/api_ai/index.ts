import {genai} from "./src/aiStreamer"
import { history_route } from "./src/hestory";

Bun.serve(
{
    port: 3500,
    hostname: "0.0.0.0",

    routes:
    {
        "/api/ai/request": genai,
        "/api/ai/hestory" : history_route,
    }
}
);

console.log("Ai_server started and ready");
