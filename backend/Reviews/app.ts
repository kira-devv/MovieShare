import Fastify from "fastify";
import type { FastifyRequest, FastifyReply } from "fastify";
import cookie from "@fastify/cookie";
import * as jose from "jose";

export const fastify = Fastify({
    logger: false
});

fastify.register(cookie);

declare module "fastify" {
    interface FastifyRequest {
        user: jose.JWTPayload;
    }
}

export async function auth(request: FastifyRequest, reply: FastifyReply)
{
    const token = request.cookies["auth_token"];
    if (!token)
    {
        return reply.status(401).send({ error: "token not undefined" });
    }
    try
    {
        const jwtSecret = Bun.env.JWT_ACCESS_SECRET;
        if (!jwtSecret)
        {
            request.log.error("JWT_ACCESS_SECRET is not configured");
            return reply.status(500).send({ error: "Authentication is not configured" });
        }
        const secret = new TextEncoder().encode(jwtSecret);

        const { payload } = await jose.jwtVerify(token, secret, { algorithms: ["HS256"] });
        request.user = payload;
    }
    catch
    {
        return reply.status(401).send({ error: "Invalid token" });
    }
}