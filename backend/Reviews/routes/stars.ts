import  {auth, fastify} from "../app.ts";
import  {pool} from "../DB_connect/database.ts"
import type { FastifyReply, FastifyRequest } from "fastify";


fastify.get("/api/reviews/rating/:movie_id",{preHandler : auth}, 
async (request: FastifyRequest, reply: FastifyReply) => {
    const { movie_id } = request.params as {
        movie_id?: string;
    };

    if (!movie_id) {
        return reply.status(400).send({
            error: "movie_id is required as a query parameter",
        });
    }

    const movieId = Number(movie_id);

    if (!Number.isSafeInteger(movieId) || movieId <= 0 || movieId > 2147483647)
    {
        return reply.status(400).send({
            error: "movie_id must be a positive integer",
        });
    }

    try {
        const result = await pool.query(
            `
            SELECT
                COUNT(*) AS count,
                COALESCE(SUM(rating), 0) AS sum
            FROM reviews
            WHERE movie_id = $1
            `,
            [movieId]
        );

        const count = Number(result.rows[0].count);
        const sum = Number(result.rows[0].sum);

        const average = count > 0 ? sum / count : 0;

        return reply.status(200).send({
            stars: average,
            error: "",
        });
    }
    catch (error)
    {
        console.error("Failed to calculate movie rating:");
        console.error(error);

        return reply.status(500).send({
            error: "Database error",
        });
    }
});


