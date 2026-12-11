import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import nodemailer from 'nodemailer'



export const twofaCookieOptions = { httpOnly: true, secure: true, sameSite: 'lax', path: '/' }
export const hashCode = (code) => {
    const hash = crypto.createHmac('sha256', process.env.ACCESS_SECERT_HASH).update(code).digest('hex')
    return hash
}

const tries = {}

export function CanTry(cookieName,userId) {
    const key = cookieName + userId
    tries[key] = (tries[key] || 0 ) + 1
    return tries[key] <= 5
}


export async function sendCode(res, user, cookieName) {
    const code = crypto.randomInt(0, 1000000).toString().padStart(6, '0')
    if (!process.env.GMAIL_USER || !process.env.GMAIL_APP_PASSWORD)
        throw new Error('GMAIL_USER or GMAIL_APP_PASSWORD is empty in .env')
    const mailer = nodemailer.createTransport({
        service: 'gmail',
        auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD},
    })
    const purpose = cookieName === 'twofa_pending' ? 'login' : 'password reset'
    await mailer.sendMail({
        from: `MovieShare <${process.env.GMAIL_USER}>`,
        to: user.email,
        subject: `Your MovieShare ${purpose} code`,
        text: `Your ${purpose} code is ${code}. It expires in 3 minutes.`,
    })
    const token = jwt.sign({ sub: user.id, code: hashCode(code) }, process.env.ACCESS_SECRET_OTP, { expiresIn: '3m' })
    res.cookie(cookieName, token, { ...twofaCookieOptions, maxAge: 3 * 60 * 1000 })
    tries[cookieName + user.id] = 0 // initialize
}

export const readPending = (req, cookieName) => {
    try { 
        return jwt.verify(req.cookies[cookieName], process.env.ACCESS_SECRET_OTP, { algorithms: ['HS256'] })
    }
    catch { 
        return null 
    }
}