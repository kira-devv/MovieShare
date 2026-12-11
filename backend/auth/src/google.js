import crypto from 'crypto'
import { one } from './db.js'

function fixName(name, fallback)
{
    name = (name || '').replace(/[^a-zA-Z0-9_]/g, '').slice(0, 20) // remove bad characters, max 20
    if (!name)
        name = fallback
    while (name.length < 4)
        name += '_'
    return name
}

async function createGoogleUserInfo(google)
{
    const firstName = fixName(google.given_name, 'User')
    const lastName = fixName(google.family_name, 'User')
    let base = `${firstName}${lastName}`.toLowerCase().slice(0, 14)
    for (let i = 0; i < 10; i++) {
        let username;
        if (i)
            username = base + crypto.randomBytes(3).toString('hex')
        else
            username = base;
        try {
            return await one(
                'INSERT INTO users (email, google_id, first_name, last_name, username) VALUES ($1, $2, $3, $4, $5) RETURNING *',
                [google.email.toLowerCase(), google.sub, firstName, lastName, username]
            )
        } catch (err) {
            if (err.code !== '23505' || !String(err.constraint).includes('username')) throw err
        }
    }
    throw new Error('could not create a unique username')
}

export async function findOrCreateGoogleUser(google)
{    let user = await one('SELECT * FROM users WHERE google_id = $1', [google.sub])
    if (user)
        return { user, isNew: false }
    user = await one('UPDATE users SET google_id = $1 WHERE email = $2 RETURNING *', [google.sub, google.email.toLowerCase()])
    if (user)
        return { user, isNew: false }
    user = await createGoogleUserInfo(google)
    return { user, isNew: true }
}

export async function exchangeCodeForTokens(code)
{
    const response = await fetch('https://oauth2.googleapis.com/token', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, //content type used to send data in key-value pairs in the body of an HTTP request
        body: new URLSearchParams({
            code, //authorization code received from Google
            client_id: process.env.GOOGLE_CLIENT_ID, //id of project in google cloud console
            client_secret: process.env.GOOGLE_CLIENT_SECRET, //secret key used to authenticate the client application with Google
            redirect_uri: process.env.GOOGLE_REDIRECT_URI, //URL to redirect after user login
            grant_type: 'authorization_code', //grant type is authorization_code, which means we are exchanging an authorization code for access and refresh tokens
        }),
    })
    const data = await response.json().catch(() => ({}))
    if (!response.ok) {
        console.error('Google token exchange failed', response.status, data.error, data.error_description) 
        throw new Error(`Google token exchange failed (${response.status})`)
    }
    return data
}

// fetch user info from Google using the access token
export async function getGoogleUserInfo(accessToken) {
    const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
        headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!response.ok) throw new Error('failed to fetch Google user info')
    return response.json()
}