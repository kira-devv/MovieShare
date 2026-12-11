export type ChatMessage = {
  id: number;
  user: string;
  bot: string;
};

export type RawMessage = {
  id: number;
  role: "user" | "assistant";
  message: string;
  created_at: string;
};

function pairMessages(rows: RawMessage[]): ChatMessage[]
{
    const messages: ChatMessage[] = [];
    let pending: { id: number; message: string } | null = null;

    for (const row of rows)
    {
        if (row.role === "user")
            pending = { id: row.id, message: row.message };
        else if (row.role === "assistant" && pending)
        {
            messages.push({id: pending.id, user: pending.message, bot: row.message});
            pending = null;
        }
    }

    return messages;
}


export async function fetchHistory(): Promise<ChatMessage[]>
{
    try
    {
        const res = await fetch("/api/ai/hestory", {
            credentials: "include"
        });

        if (!res.ok)
            throw new Error("History fetch failed");

        const rows: RawMessage[] = await res.json();
        return pairMessages(rows);
    }
    catch{
        return [];
    }
}