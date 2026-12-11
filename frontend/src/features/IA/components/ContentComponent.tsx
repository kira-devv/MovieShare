import { useEffect, useState, useRef } from "react";
import ChatSide from "./ChatSide";
import UserSide from "./UserSide";
import sendMessage from "./request";
import { fetchHistory, type ChatMessage } from "./fetch_hestory";

type ContentComponent_TYPE = {
    text: string;
    submit: boolean;
    turn_load: (val: boolean) => void;
    onProcessed: () => void;
};

export default function ContentComponent({text, submit, onProcessed, turn_load}: ContentComponent_TYPE)
{
    const [history, setHistory] = useState<ChatMessage[]>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [initialized, setInitialized] = useState(false);

    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() =>
    {
        let cancelled = false;

        fetchHistory().then((data) => {
            if (cancelled) return;

            setHistory(data);
            setInitialized(true);
        });

        if (containerRef.current)
            containerRef.current.scrollTop = containerRef.current.scrollHeight;

        return () => {
            cancelled = true;
        };
    }, []);

    useEffect(() =>
    {
        if (containerRef.current)
            containerRef.current.scrollTop = containerRef.current.scrollHeight;
    }, [history, loading]);

    useEffect(() =>
    {
        if (!submit || !text.trim() || !initialized)
            return;

        let cancelled = false;
        const id = Date.now();
        let botResponse = "";

        const updateBot = (bot: string) => {
            setHistory((prev) =>
                prev.map((msg) => msg.id === id ? { ...msg, bot } : msg)
            );
        };

        const request = async () => {
            setLoading(true);
            setError(null);

            setHistory((prev) => [
                ...prev,
                { id, user: text, bot: "" }
            ]);

            try
            {
                const success = await sendMessage(text, (chunk) => {
                    if (cancelled) return;

                    botResponse += chunk;
                    updateBot(botResponse);
                });

                if (!success)
                    throw new Error("too many request, try again later");

                if (cancelled) return;
    
            }
            catch (err)
            {
                if (!cancelled)
                {
                    updateBot("");
                    setError(err instanceof Error ? err.message : "Unexpected error");
                }
            }
            finally
            {
                if (!cancelled) {
                    setLoading(false);
                    turn_load(false);
                    onProcessed();
                }
            }
        };

        request();

        return () => { cancelled = true; };
    }, [submit, text, onProcessed, turn_load, initialized]);

    return (
        <div
            ref={containerRef}
            className="w-full flex-1 overflow-y-auto"
        >
            {history.map((message) => (
                <div key={message.id} className="w-full px-4 md:px-8">
                    <UserSide text={message.user} />
                    {message.bot ? (
                        <ChatSide text={message.bot} />
                    ) : null}
                </div>
            ))}

            {loading && (
                <div className="flex items-center gap-3 px-4 py-5 md:px-8 w-fit">
                    <span className="text-sm text-white/40">
                        AI is thinking
                    </span>
                </div>
            )}

            {error && (
                <p className="text-sm text-red-300/90 rounded-xl border border-red-500/20 bg-red-500/5 m-4 px-4 py-2 w-fit">
                    {error}
                </p>
            )}
        </div>
    );
}