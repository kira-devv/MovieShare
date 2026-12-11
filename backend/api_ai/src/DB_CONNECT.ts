import { Pool } from "pg";

const pool = new Pool({
    user: Bun.env.AI_DB_USER,
    host: Bun.env.AI_DB_HOST,
    password: Bun.env.AI_DB_PASSWORD,
    database: Bun.env.AI_DB_NAME,
    port: 5432,
});


pool.on("error", (err : Error) => {
    console.error("Unexpected PostgreSQL pool error:", err);
});

export { pool };