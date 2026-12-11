
import Card from "./Card";
import { useEffect, useState } from "react";
import { send_request, recive_response } from "./api_connection";

interface Review {
    id: number;
    userName: string;
    moviePath: string;
    reviewText: string;
    rating: number;
    path: string,
    createdAt: string;
}

interface MovieInfo {
    PmovieId: number | null;
    isRefresh : () => void;
}


export default function Content({ PmovieId , isRefresh}: MovieInfo)
{
    const [reviews, setReviews] = useState<Review[]>([]);
    const [err, setError] = useState<string | null>(null);
    const [comment, setComment] = useState<string>("");
    const [rating, setRating] = useState<number>(0);
    const [submitting, setSubmitting] = useState<boolean>(false);
    const [submited, SetSubmited] = useState<boolean>(false);
    const [currentPage, setCurrentPage] = useState(1);
    const [totalReviews, setTotalReviews] = useState(0);

    const reviewsPerPage = 5;
    const totalPages = Math.ceil(totalReviews / reviewsPerPage);
    const textNum = 250;
    const movieId = PmovieId;



    useEffect(() =>
    {
        setCurrentPage(1);
    }, [movieId]);

    async function getting_data(url: string)
    {
        try
        {
            const result = await recive_response(url, movieId, currentPage, reviewsPerPage);

            setReviews(result.reviews);
            setTotalReviews(result.totalReviews);
            isRefresh();
        }
        catch (err)
        {
            console.error("Error while fetching:", err);
        }
    }
    useEffect(() =>
    {
        const a = async () =>  getting_data("/api/reviews/all");//file warning
        a();
    }, [movieId, currentPage, submited]);


    async function send_data()
    {
        const text = comment.trim();

        if (!text)
            return setError("Comment cannot be empty");

        if (rating < 1 || rating > 5)
            return setError("Please select a rating");

        try
        {
            setSubmitting(true);
            await send_request({movieId, text, rating});
            setComment("");
            setRating(0);
            SetSubmited((e : boolean) => !e);
            setError(null);
            isRefresh();
        }
        catch (err)
        {
            console.error("Error while sending:", err);
        }
        finally
        {
            setSubmitting(false);
        }
    }

    function calculating()
    {
        return (textNum - comment.length);
    }

    return (
        <div className="flex-1 w-full flex flex-col gap-4 px-2 2xl:px-11 py-4 2xl:py-16 bg-[#080b10] overflow-y-auto overflow-x-hidden items-center sm:items-stretch">
           <div className="flex w-full flex-col sm:items-start gap-3 sm:px-11">
            <div className="flex w-full flex-col gap-3 md:flex-row sm:items-start">

                <div className="flex w-full flex-col gap-1 sm:gap-3">
                    <textarea
                        value={comment}
                        onChange={(e) => {
                            if (e.target.value.length > textNum)
                                return;
                            setComment(e.target.value);
                        }}
                        maxLength={textNum}
                        className="max-h-16 w-full resize-none scrollbar-none rounded-md border border-red-900 bg-zinc-900 p-3 text-sm text-white outline-none placeholder:text-zinc-500 focus:border-red-600 focus:ring-1 focus:ring-red-600 sm:h-24 sm:text-base"
                        placeholder="Write your message..."
                    />
                    <p className="text-base font-black text-red-500 sm:text-lg">
                        {calculating()}
                    </p>
                </div>

                <button
                    onClick={send_data}
                    disabled={submitting}
                    className="min-h-16 md:w-50 w-full rounded-lg bg-red-800 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-700 active:bg-red-900 disabled:cursor-not-allowed disabled:opacity-50  sm:px-8 sm:text-base"
                >
                    {submitting ? "Submitting..." : "Submit"}
                </button>
            </div>

            {/* Rating */}
            <select
                value={rating}
                onChange={(e) => setRating(Number(e.target.value))}
                className="w-full rounded-lg border border-red-900 bg-zinc-900 p-3 text-white outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600 sm:w-40 sm:shrink-0"
            >
                <option value="0">Select a rating</option>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4</option>
                <option value="5">5</option>
            </select>

        </div>
            {err &&
                <div className="w-full rounded-lg border border-red-500/30 bg-[#161616] p-4 text-sm text-red-400" role="alert">
                    {err}
                </div>
            }

            {reviews.map((review) => (
                <Card
                    comment={review.reviewText}
                    date={review.createdAt}
                    user_name={review.userName}
                    rate={review.rating}
                    key={review.id}
                />
            ))}

            {totalPages > 1 && (
            <div className="flex justify-center items-center gap-4 mt-4">
                {currentPage > 1 && (
                    <button
                        onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                        className="px-4 py-2 rounded-md bg-zinc-800 text-white hover:bg-zinc-700"
                    >
                        Prev
                    </button>
                )}

                <span className="text-white">
                    {currentPage} / {totalPages}
                </span>

                {currentPage < totalPages && (
                    <button
                        onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                        className="px-4 py-2 rounded-md bg-zinc-800 text-white hover:bg-zinc-700"
                    >
                        Next
                    </button>
                )}
            </div>
)}
        </div>
    );
}
