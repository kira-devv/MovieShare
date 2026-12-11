import express from 'express'
import bcrypt from 'bcrypt'
import cookieParser from 'cookie-parser'
import crypto from 'crypto'
import jwt from 'jsonwebtoken'
import { pool, initDb, one } from './db.js'
import { signAccessToken, acessCookieOptions ,refreshCookieOptions, hashToken ,createUserSession ,refreshUserSession ,readToken } from './jwt.js'
import { findOrCreateGoogleUser, exchangeCodeForTokens, getGoogleUserInfo } from './google.js'
import { notifyProfileService } from './profileService.js'
import { sendCode, hashCode, twofaCookieOptions, readPending } from './otp.js'
import { CanTry } from './otp.js'
const app = express()
app.use(express.json())
app.use(cookieParser())

const REQUIRED_ENV = [
    'DATABASE_URL',
    'INTERNAL_API_KEY',
    'JWT_ACCESS_SECRET',
    'JWT_REFRESH_SECRET',
    'ACCESS_SECRET_OTP',
    'ACCESS_SECERT_HASH',
    'PASS_PEPPER',
    'GOOGLE_CLIENT_ID',
    'GOOGLE_CLIENT_SECRET',
    'GOOGLE_REDIRECT_URI',
    'GMAIL_USER',
    'GMAIL_APP_PASSWORD',
    'PROFILE_SERVICE_URL',
]

for (const name of REQUIRED_ENV) {
    if (!process.env[name]) {
        console.error('Missing required environment variable:', name)
        process.exit(1)
    }
}

app.post('/api/auth/register', async (req, res) => {
    const { password, firstName, lastName, username } = req.body ?? {}
    const email = String(req.body?.email || '').trim().toLowerCase()
    if (email.includes('\0'))
        return res.status(400).json({ error: 'invalid email format' })
    if (typeof password !== 'string' || typeof firstName !== 'string'
        || typeof lastName !== 'string' || typeof username !== 'string')
        return res.status(400).json({ error: 'all fields must be text' })
    if (!email || !password || !firstName || !lastName || !username)
        return res.status(400).json({ error: 'all fields are required' })
    const rule = /^[a-zA-Z0-9_]{4,20}$/ //Regular Expression
    if (username === 'stats' || username === 'search' || username === 'register' || username === 'resources')
        return res.status(409).json({ error: "This username is reserved and cannot be used for registration." })
    if (!rule.test(username))
        return res.status(400).json({ error: 'Username must be 4-20 letters, numbers or _' })
    if (!rule.test(firstName) || !rule.test(lastName))
        return res.status(400).json({ error: 'First and last name must be 4-20 letters, numbers or _' })
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return res.status(400).json({ error: 'invalid email format' })
    if (password.length < 8 || Buffer.byteLength(password) > 64)
        return res.status(400).json({ error: 'password must be at least 8 characters' })
    const existing = await one('SELECT password FROM users WHERE email = $1', [email])
    if (existing) {
        return res.status(409).json({ error: existing.password ? 'This email is already registered.' : 'This email is already registered via Google Sign-In. Use "Continue with Google" to log in instead.' })
    }
    let user
    try {
        user = await one(
            'INSERT INTO users (email, password, first_name, last_name, username) VALUES ($1, $2, $3, $4, $5) RETURNING *',
            [email, await bcrypt.hash(password + process.env.PASS_PEPPER, 12), firstName, lastName, username]
        )
    } catch (err) {
        if (err.code === '23505') return res.status(409).json({ error: "Email or username is already registered." })
        throw err
    }
    const ok = await notifyProfileService(user, signAccessToken(user))
    if (!ok) {
        await pool.query('DELETE FROM users WHERE id = $1', [user.id])
        return res.status(502).json({ error: 'Could not create your profile, please try again.' })
    }
    await createUserSession(res, user)
    res.sendStatus(201)
})

app.post('/api/auth/login', async (req, res) => {
    const { password } = req.body ?? {}
    const email = String(req.body?.email || '').trim().toLowerCase()
    if (email.includes('\0'))
        return res.status(400).json({ error: 'invalid email format' })
    if (!email || !password)
        return res.status(400).json({ error: 'Email and password are required' })
    const user = await one('SELECT * FROM users WHERE email = $1', [email])
    if (!user)
        return res.status(401).json({ error: 'email or password not valid' })
    if (!user.password)
        return res.status(400).json({ error: 'This account uses Google Sign-In. Use "Continue with Google" instead.' })
    if (!(await bcrypt.compare(password + process.env.PASS_PEPPER , user.password)))
        return res.status(401).json({ error: 'email or password not valid' })
    if (user.twofa_enabled) { 
        await sendCode(res, user, 'twofa_pending');
        return res.json({ twofa: true })
    }
    await createUserSession(res, user) 
    res.sendStatus(200)
})

app.post('/api/auth/session/logout', async (req, res) => {
    const token = req.cookies.refreshToken
    if (token) {
        await pool.query('DELETE FROM refresh_tokens WHERE token_hash = $1', [hashToken(token)]).catch(console.error)
    }
    res.clearCookie('auth_token', acessCookieOptions)
    res.clearCookie('refreshToken', refreshCookieOptions)
    res.sendStatus(200)
})

app.post('/api/auth/session/refresh', async (req, res) => {
    if (!req.cookies.refreshToken)
        return res.json({ refreshed: false })
    if (await refreshUserSession(req, res))
        return res.json({ refreshed: true })
    res.clearCookie('auth_token', acessCookieOptions)
    res.clearCookie('refreshToken', refreshCookieOptions)
    res.json({ refreshed: false })
})


app.get('/api/auth/me', async (req, res) => {
    const user = readToken(req.cookies.auth_token, process.env.JWT_ACCESS_SECRET)
    if (!user)
        return res.json({ authenticated: false })   // not logged in: normal answer, 200
    const row = await one('SELECT password FROM users WHERE username = $1', [user.username])
    if (!row)
        return res.json({ authenticated: false })
    res.json({ authenticated: true, user, isGoogle: row.password === null })
})

//1
app.get('/api/auth/google', (req, res) => {
    const state = crypto.randomBytes(16).toString('hex')
    res.cookie('oauth_state', state, { ...acessCookieOptions, maxAge: 5 * 60 * 1000 })
    const params = new URLSearchParams({
        client_id: process.env.GOOGLE_CLIENT_ID,
        redirect_uri: process.env.GOOGLE_REDIRECT_URI,
        response_type: 'code',
        scope: 'openid email profile',
        state,
        prompt: 'select_account',
    })
    const url = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
    res.redirect(url)
})

app.get('/api/auth/google/callback', async (req, res) => {
    try {
        const { code, state } = req.query
        res.clearCookie('oauth_state', acessCookieOptions)
        if (!code || !state || state !== req.cookies.oauth_state)
            return res.redirect('/login?error=google');
        const tokens = await exchangeCodeForTokens(code)
        const google = await getGoogleUserInfo(tokens.access_token)
        if (!google.email || !google.email_verified) {
            console.warn('Google callback: email missing or not verified')
            return res.redirect('/login?error=google');
        }
        const { user, isNew } = await findOrCreateGoogleUser(google)
        if (isNew) {
            const ok = await notifyProfileService(user, signAccessToken(user))
            if (!ok) {
                await pool.query('DELETE FROM users WHERE id = $1', [user.id])
                return res.redirect('/login?error=google')
            }
        }
        if (user.twofa_enabled)
        {
            await sendCode(res, user, 'twofa_pending');
            return res.redirect('/login')
        }
        await createUserSession(res, user)
        res.redirect('/home')
    } catch (err) {
        console.error('Google OAuth callback failure', err.message)
        res.redirect('/login?error=google');
    }
})

app.get('/api/auth/2fa', async (req, res) => {
    const me = readToken(req.cookies.auth_token, process.env.JWT_ACCESS_SECRET)
    if (!me)
        return res.status(401).json({ error: 'unauthenticated' })
    const user = await one('SELECT twofa_enabled FROM users WHERE username = $1', [me.username])
    res.json({ enabled: user.twofa_enabled })
})

app.post('/api/auth/2fa/toggle', async (req, res) => {
    const me = readToken(req.cookies.auth_token, process.env.JWT_ACCESS_SECRET)
    if (!me)
        return res.status(401).json({ error: 'unauthenticated' })
    const { toggle } = req.body ?? {}
    if (typeof toggle !== 'boolean')
        return res.status(400).json({ error: 'toggle must be a boolean' })
    await pool.query(
        'UPDATE users SET twofa_enabled = $1 WHERE username = $2',
        [toggle, me.username]
    )
    res.json({ enabled: toggle })
})

app.get('/api/auth/2fa/pending', (req, res) => {
    res.json({ pending: Boolean(readPending(req, 'twofa_pending'))})
})

app.delete('/api/auth/2fa/pending', (req, res) => {
    res.clearCookie('twofa_pending', twofaCookieOptions)
    res.sendStatus(200)
})

app.post('/api/auth/2fa/verify', async (req, res) => {
    const pending = readPending(req, 'twofa_pending')
    if (!pending)
        return res.json({ error: 'Code expired, please log in again.', restart: true })
     if (!CanTry('twofa_pending', pending.sub)){
        res.clearCookie('twofa_pending', twofaCookieOptions)
        return res.json({ error: 'Too many tries, please log in again.', restart: true })
    }
    const code = String(req.body?.code || '')
    if (hashCode(code) !== pending.code)
        return res.json({ error: 'Invalid code.'})
    res.clearCookie('twofa_pending', twofaCookieOptions)
    const user = await one('SELECT * FROM users WHERE id = $1', [pending.sub])
    await createUserSession(res, user)
    res.sendStatus(200)
})

app.post('/api/auth/forgetPassword', async (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase()
    if (email.includes('\0') || !email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return res.status(400).json({ error: 'invalid email format' })
    const user = await one('SELECT * FROM users WHERE email = $1', [email])
    if (!user)
        return res.status(404).json({ error: 'No account found with this email.' })
    if (!user.password)
        return res.status(400).json({error: 'this account is register with Google, use Continue with Google'})
    await sendCode(res, user, 'reset_pending')
    res.json({ message: 'A code was sent to your email.' })
})

app.post('/api/auth/forgetPassword/verify', (req, res) => {
    const pending = readPending(req, 'reset_pending')
    if (!pending)
        return res.json({ error: 'Code expired, please try again.', restart: true })
    if (!CanTry('reset_pending',pending.sub)){
        res.clearCookie('reset_pending', twofaCookieOptions)
        return res.json({ error: 'Too many tries, please ask for a new code.', restart: true })
    }
    if (hashCode(String(req.body?.code || '')) !== pending.code)
        return res.json({ error: 'Invalid code.'})
    res.clearCookie('reset_pending', twofaCookieOptions)
    const token = jwt.sign({ sub: pending.sub, verified: true }, process.env.ACCESS_SECRET_OTP, { expiresIn: '5m' })
    res.cookie('reset_verified', token, { ...twofaCookieOptions, maxAge: 5 * 60 * 1000 })
    res.json({ valid: true })
})

app.get('/api/auth/forgetPassword/verified', (req, res) => {
    res.json({ verified: Boolean(readPending(req, 'reset_verified')?.verified) })
})

app.post('/api/auth/forgetPassword/reset', async (req, res) => {
    const verified = readPending(req, 'reset_verified')
    if (!verified || !verified.verified)
        return res.status(401).json({ error: 'Session expired, please ask for a new code.' })
    const password = req.body?.password
    if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 64)
        return res.status(400).json({ error: 'Password must be 8 to 64 characters.' })
    const hash = await bcrypt.hash(password + process.env.PASS_PEPPER, 12)
    await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hash, verified.sub])
    await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [verified.sub])
    res.clearCookie('reset_verified', twofaCookieOptions)
    res.sendStatus(200)
})

app.get('/api/auth/forgetPassword/pending', (req, res) => {
    res.json({pending: Boolean(readPending(req, 'reset_pending'))})
})

app.delete('/api/auth/forgetPassword/pending', (req, res) => {
    res.clearCookie('reset_pending', twofaCookieOptions)
    res.clearCookie('reset_verified', twofaCookieOptions)
    res.sendStatus(200)
})

app.post('/api/auth/updatePassword', async (req, res) => {
    const me = readToken(req.cookies.auth_token, process.env.JWT_ACCESS_SECRET)
    if (!me)
        return res.status(401).json({ error: 'unauthenticated' })
    const { currentPassword, newPassword } = req.body ?? {}
    if (typeof newPassword !== 'string' || newPassword.length < 8 || Buffer.byteLength(newPassword) > 64)
        return res.status(400).json({ error: 'password must be at least 8 characters' })
    const user = await one('SELECT * FROM users WHERE username = $1', [me.username])
    if (!user)
        return res.status(401).json({ error: 'unauthenticated' })
    if (!user.password)
        return res.status(400).json({ error: 'This account uses Google Sign-In, you cannot set a password here.' })
    if (user.password && !(await bcrypt.compare(String(currentPassword || '') + process.env.PASS_PEPPER, user.password)))
        return res.status(400).json({ error: 'Current password is not correct' })
    const hashedPassword = await bcrypt.hash(newPassword + process.env.PASS_PEPPER, 12)
    await pool.query('UPDATE users SET password = $1 WHERE id = $2', [hashedPassword, user.id])
    await pool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [user.id])
    await createUserSession(res, user)
    res.json({ message: 'Password updated.' })
})

app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed')
        return res.status(400).json({ error: 'Invalid JSON body' })
    if (err.type === 'entity.too.large')
        return res.status(413).json({ error: 'Request body is too large' })
    if (err.status >= 400 && err.status < 500)
        return res.status(err.status).json({ error: 'Bad request' })
    console.error(`${req.method} ${req.path} failed`, err)
    res.status(500).json({ error: 'Internal server error' })
})

try {
    await initDb()
} catch (err) {
    console.error('Database initialization failed:', err)
    process.exit(1)
}

app.listen(3000, () => console.log('Auth server is running on port 3000'))