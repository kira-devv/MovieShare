
import auth from "./auth";
import { ai, rules } from "../global";
import rateLimit from "./ratelimit";
import { ThinkingLevel } from "@google/genai";
import { pool } from "./DB_CONNECT";
import { select_hestory } from "./fetching_hestory";
import type { BunRequest } from "bun";

interface Body {
    text?: string;
}

async function insert_message_id(
    message: string,
    userId: number,
    role: "user" | "assistant"
) {
    await pool.query(
        "INSERT INTO messages (user_id, role, message) VALUES ($1, $2, $3)",
        [userId, role, message]
    );
}

export const genai = async (req: BunRequest) => {
    try
    {
        const userId = await auth(req);

        if (userId === null)
            return Response.json(
                { error: "Unauthorized" },
                { status: 401 }
            );

        const limit = rateLimit(String(userId), 10, 60000);

        if (!limit.allowed)
            return Response.json(
                { ok: false, error: "Too many requests. Try again later." },
                { status: 429 }
            );

        const body = await req.json() as Body;
        let text = body.text;

        if (typeof text !== "string")
            text = String(text ?? "");
        
        text = text.trim();
        if (!text)
            return Response.json(
                { error: "Message is required" },
                { status: 400 }
            );

        if (text.length > 7000)
            return Response.json(
                { error: "sent long message" },
                { status: 400 }
            );

        const history = await select_hestory(Number(userId));

        await insert_message_id(text, userId, "user");

        const stream = await ai.models.generateContentStream({
            model: "gemini-3.5-flash-lite",
            config: {
                systemInstruction: `${rules}
                HISTORY:
                ${JSON.stringify(history)}`,
                maxOutputTokens: 500,
                thinkingConfig: {
                    thinkingLevel: ThinkingLevel.MINIMAL
                }
            },
            contents: [{ role: "user", parts: [{ text }] }]
        });

        const encoder = new TextEncoder();
        let cancelled = false;

        return new Response(
            new ReadableStream({
                async start(controller)
                {
                    let collected = "";

                    try
                    {
                        for await (const chunk of stream)
                        {
                            if (cancelled)
                                break;

                            if (!chunk.text)
                                continue;

                            collected += chunk.text;

                            controller.enqueue(
                                encoder.encode(chunk.text)
                            );
                        }

                        if (!cancelled && collected)
                        {
                            await insert_message_id(
                                collected,
                                Number(userId),
                                "assistant"
                            );
                        }
                    }
                    catch (error)
                    {
                        if (!cancelled)
                            console.error("Gemini stream failed:", error);
                    }
                    finally
                    {
                        if (!cancelled)
                        {
                            try {
                                controller.close();
                            }
                            catch {}
                        }
                    }
                },

                cancel() {
                    cancelled = true;
                }
            }),
            {
                headers: {
                    "Content-Type": "text/plain; charset=utf-8",
                    "Cache-Control": "no-cache, no-transform",
                    "X-Accel-Buffering": "no"
                }
            }
        );
    }
    catch (error: any) {
        if (error?.status === 503) {
            return Response.json(
                { ok: false, error: "AI is temporarily unavailable. Please try again." },
                {status: 429}
            );
        }

        console.error("AI request failed:", error);

        return Response.json(
            { ok: false, error: "AI request failed" },
        );
    }
};
