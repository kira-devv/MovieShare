import { pool } from "./DB_CONNECT";

async function select_hestory(userId: number)
{
    const res = await pool.query(`
        SELECT id, role, message, created_at
        FROM messages
        WHERE user_id = $1
        ORDER BY id DESC
        LIMIT 20
    `, [userId]);

    return res.rows.reverse();
}

export {select_hestory};