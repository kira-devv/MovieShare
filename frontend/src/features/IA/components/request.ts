
export default async function sendMessage(text: string,  onChunk: (chunk: string) => void): Promise<boolean>
{
    const response = await fetch("/api/ai/request", {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({ text }),
    });

    const contentType = response.headers.get("content-type") ?? "";

    if (contentType.includes("application/json"))
    {
        const res = await response.json();
        return response.ok && res.ok === true;
    }

    if (!response.ok || !response.body)
        return false;

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    try
    {
        while (true)
        {
            const { done, value } = await reader.read();

            if (done)
                break;

            const chunk = decoder.decode(value, { stream: true });

            if (chunk.includes("[STREAM_ERROR]"))
            {
                await reader.cancel();
                return false;
            }

            if (chunk)
                onChunk(chunk);
        }

        const remaining = decoder.decode();

        if (remaining)
            onChunk(remaining);

        return true;
    }
    catch (error)
    {
        await reader.cancel().catch(() => {});
        throw error;
    }
}
