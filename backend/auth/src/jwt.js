import jwt from 'jsonwebtoken'
import crypto, { randomUUID } from 'crypto'
import { pool, one } from './db.js'

export const acessCookieOptions = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' }
export const refreshCookieOptions = { httpOnly: true, secure: true, sameSite: 'strict', path: '/api/auth/session' }
export const hashToken = (raw) => {
    const hash = crypto.createHash('sha256').update(raw).digest('hex') // create a SHA-256 hash of the raw token and return it as a hexadecimal string
    return hash
}

export const signAccessToken = (user) => {
    const token = jwt.sign(
        { username: user.username,
            userId: user.id
        },
         process.env.JWT_ACCESS_SECRET,
          { expiresIn: '15m' })
    return token
}

export const signRefreshToken = (user) => {
    const token = jwt.sign(
        { sub: String(user.id) }, 
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: '7d', jwtid: randomUUID(), })
    return token
}
export function readToken(token, accessSecret) {
    try {
        const payload = jwt.verify(token, accessSecret, { algorithms: ['HS256'] })
        return payload
    } catch {
        return null
    }
}

export async function createUserSession(res, user) {
    const accessToken = signAccessToken(user) 
    const refreshToken = signRefreshToken(user)
    await pool.query("DELETE FROM refresh_tokens WHERE created_at < NOW() - INTERVAL '7 days'")
    await pool.query(
        'INSERT INTO refresh_tokens (user_id, token_hash) VALUES ($1, $2)', [user.id, hashToken(refreshToken)]
    )
    res.cookie('auth_token', accessToken, { ...acessCookieOptions, maxAge: 15 * 60 * 1000 })
    res.cookie('refreshToken', refreshToken, { ...refreshCookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 })
    return accessToken
}

export async function refreshUserSession(req, res) {
    const token = req.cookies.refreshToken
    try {
        const paylod = readToken(token, process.env.JWT_REFRESH_SECRET) 
        if (!paylod)
            return null
        const userId = paylod.sub
        const result = await pool.query(
            'DELETE FROM refresh_tokens WHERE token_hash = $1',
            [hashToken(token)]
        )
        if (result.rowCount === 0)
            return null
        //load the user and give a new session (new access + refresh tokens)
        const user = await one('SELECT * FROM users WHERE id = $1', [userId])
        const accessToken = await createUserSession(res, user)
        return accessToken
    } catch {
        return null
    }
}