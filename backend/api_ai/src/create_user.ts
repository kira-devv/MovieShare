import type { BunRequest } from "bun";



interface body
{
    id : number;
}
export async function create_user(req: BunRequest)
{
    const body = await req.json() as body;

    const userId = body.id;

    if (isNaN(Number(userId)))
        return Response.json({ error: "bad request" }, { status: 400 });
    return Response.json({ ok: true });
}