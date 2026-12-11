
type RateLimitEntry = {
    count: number;
    resetAt: number;
};

const requests = new Map<string, RateLimitEntry>();

export default function rateLimit(key: string, limit: number, ms: number)
{
    const now = Date.now();
    let entry = requests.get(key);

    if (!entry || now >= entry.resetAt)
    {
        entry = {
            count: 0,
            resetAt: now + ms
        };

        requests.set(key, entry);
    }

    if (entry.count >= limit)
        return { allowed: false };

    entry.count++;
    return { allowed: true };
}