import { auth, fastify } from "../app.ts";
import { pool } from "../DB_connect/database.ts";
import type { FastifyReply, FastifyRequest } from "fastify";

interface ReviewPost {
    movieId?: number;
    reviewText?: string;
    rating?: number;
}

fastify.post("/api/reviews/post", { preHandler: auth }, async (request: FastifyRequest, reply: FastifyReply) =>
{
    const data = (request.body ?? {}) as ReviewPost;
    
    const username = request.user.username;

    if (!username || data.movieId === undefined || data.reviewText === undefined || data.rating === undefined)
        return reply.status(400).send({ error: "Required: movieId, reviewText, rating" });

    if (!Number.isSafeInteger(data.movieId) || data.movieId <= 0 || data.movieId > 2147483647)
        return reply.status(400).send({ error: "movieId must be a positive integer" });

    if (!Number.isInteger(data.rating) || data.rating < 1 || data.rating > 5)
        return reply.status(400).send({error: "rating must be an integer between 1 and 5"});

    if (typeof data.reviewText !== "string")
        return reply.status(400).send({error: "review should be string"});

    const reviewText = data.reviewText.trim();

    if (!reviewText || reviewText.length > 250)
        return reply.status(400).send({error: "reviewText must be between 1 and 250 characters" });

    if (reviewText.includes("\0"))
        return reply.status(400).send({ error: "Review cannot contain NUL characters" });


    try
    {
        const response = await fetch(
            `https://api.themoviedb.org/3/movie/${data.movieId}`,
            {
                headers: {
                    Authorization: `Bearer ${Bun.env.TMDB_TOKEN}`,
                    accept: "application/json"
                }
            }
        );

        if (response.status === 404)
            return reply.status(404).send({ error: "Movie not found" });

        if (!response.ok)
            return reply.status(502).send({ error: "TMDB service unavailable. Try again later." });

    }
    catch (error)
    {
        return reply.status(502).send({ error: "Unable to reach TMDB. Try again later." });
    }
    try
    {
        await pool.query(
            `INSERT INTO reviews (username, movie_id, review_text, rating)
            VALUES ($1, $2, $3, $4)
            ON CONFLICT (username, movie_id)
            DO UPDATE SET
                review_text = EXCLUDED.review_text,
                rating = EXCLUDED.rating,
                created_at = NOW()`,
            [username, data.movieId, reviewText, data.rating],
        );
        return reply.status(201).send();
    }
    catch (error)
    {
        console.error("Could not insert/update review:", error);
        return reply.status(500).send({error: "Database error while saving review"});
    }
});
