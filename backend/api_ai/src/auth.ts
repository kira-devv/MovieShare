import * as jose from "jose";
import type { BunRequest } from "bun";

export default async function auth(req: BunRequest): Promise<number | null> {
    try {
        const token = req.cookies.get("auth_token");
        const secretValue = Bun.env.JWT_ACCESS_SECRET;

        if (!token || !secretValue)
            return null;

        const { payload } = await jose.jwtVerify(
            token,
            new TextEncoder().encode(secretValue),
            { algorithms: ["HS256"] }
        );

        return typeof payload.userId === "number" ? payload.userId : null;
    }
    catch (err) {
        console.error(err);
        return null;
    }
}