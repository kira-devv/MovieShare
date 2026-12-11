import {fastify} from "./app.ts";
import "./routes/getReviews.ts"
import "./routes/postReview.ts"
import "./routes/stars.ts"



const start = async () =>
{
    try
    {
        await fastify.listen({
            port: 3000,
            host: "0.0.0.0"
        });

        console.log("Server reviews are running");
    }
    catch (error)
    {
        fastify.log.error(error);
        process.exit(1);
    }
};

start();
