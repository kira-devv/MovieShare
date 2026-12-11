import type { BunRequest } from "bun";
import { select_hestory } from "./fetching_hestory";
import auth from "./auth";

export async function history_route(req: BunRequest)
{
    try
    {
        const userId = await auth(req);

        if (userId === null)
            return Response.json({ error: "Unauthorized" }, { status: 401 });

        const history = await select_hestory(userId);

        return Response.json(history);
    }
    catch (err)
    {
        console.error("History route error:", err);
        return Response.json({ error: "Internal server error" }, { status: 500 });
    }
}
