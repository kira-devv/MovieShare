export async function notifyProfileService(user, accessToken) {
    const url = process.env.PROFILE_SERVICE_URL
    if (!url) {
        console.warn('PROFILE_SERVICE_URL not set, skipping new-user notification')
        return
    }
    if (!accessToken) {
        console.warn('notifyProfileService called without an access token, skipping')
        return
    }
    try {
        const res = await fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Cookie: `auth_token=${accessToken}`,
                'INTERNAL_API_KEY': process.env.INTERNAL_API_KEY,
            },
            body: JSON.stringify({
                firstName: user.first_name,
                lastName: user.last_name,
                username: user.username,
            }),
            signal: AbortSignal.timeout(5000)
        })
        if (!res.ok) {
            console.error('profile create failed:', res.status, await res.text())
            return false
        }
        return true
    } catch (err) {
        console.error('profile notify failed:', err.message)
        return false
    }
}
