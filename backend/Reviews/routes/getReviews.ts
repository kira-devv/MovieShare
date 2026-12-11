import { auth, fastify } from "../app.ts";
import { pool } from "../DB_connect/database.ts";
import type { FastifyReply, FastifyRequest } from "fastify";

interface ReviewRow {
    username: string;
    movie_id: number;
    review_text: string;
    rating: number;
    movie_path: string | null;
    created_at: string;
}

interface   reviews_params
{
    movie?: string;
    page?: string;
    limit?: string;
}


async function getReviews(request: FastifyRequest, reply: FastifyReply)
{
    const { movie, page, limit} = request.query as reviews_params;

    const movieId = Number(movie);
    const currentPage = Number(page);
    const reviewsPerPage = Number(limit);

    if (!Number.isSafeInteger(movieId) || movieId <= 0 || movieId > 2147483647)
        return reply.status(400).send({ error: "Invalid movie ID" });

    if (!Number.isSafeInteger(currentPage) || currentPage < 1 || currentPage > 1000000 ||
    !Number.isSafeInteger(reviewsPerPage) || reviewsPerPage < 1 || reviewsPerPage > 100)
        return reply.status(400).send({ error: "Invalid pagination parameters" });
    
    try
    {
        const offset = (currentPage - 1) * reviewsPerPage;

        const [countResult, result] = await Promise.all([
            pool.query(
                `SELECT COUNT(*) AS total
                 FROM reviews WHERE movie_id = $1`,
                [movieId]
            ),

            pool.query<ReviewRow>(
                `SELECT username, movie_id, review_text, rating, created_at
                 FROM reviews
                 WHERE movie_id = $1
                 ORDER BY created_at DESC
                 LIMIT $2 OFFSET $3`,
                [movieId, reviewsPerPage, offset]
            )
        ]);

        return reply.status(200).send({
            reviews: result.rows.map((review : any) => ({
                userName: review.username,
                movieId: review.movie_id,
                reviewText: review.review_text,
                rating: review.rating,
                createdAt: review.created_at,
            })),
            totalReviews: Number(countResult.rows[0].total)
        });
    }
    catch (error) {
        console.error("Failed while querying reviews:", error);
        return reply.status(500).send({ error: "Failed to fetch reviews" });
    }
}



async function  getReviewsFromOnePerson(request: FastifyRequest, reply: FastifyReply)
{
    const usr = (request.params as { username: string }).username;;
    try
    {
         const result = await pool.query<ReviewRow>(
            `SELECT movie_id, review_text, rating, created_at
             FROM reviews WHERE username = $1 ORDER BY created_at DESC`,
            [usr],
        );

        return reply.send(
            result.rows.map((review : ReviewRow) => ({
                movieId: review.movie_id,
                reviewText: review.review_text,
                rating: review.rating,
                createdAt: review.created_at,
            })),
        );
    }
    catch(err)
    {
        console.log(err);
        return reply.status(500).send({error: "Failed to fetch from db"});
    }
}

fastify.get("/api/reviews/:username", { preHandler: auth }, getReviewsFromOnePerson);
fastify.get("/api/reviews/all", { preHandler: auth }, getReviews);
