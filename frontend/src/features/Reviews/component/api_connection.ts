interface request_type
{
  movieId: number | null;
  text: string;
  rating: number;
}

interface ReviewsResponse
{
  reviews: Review[];
  totalReviews: number;
  error?: string;
}

interface Review
{
  id: number;
  userName: string;
  moviePath: string;
  reviewText: string;
  rating: number;
  path: string;
  createdAt: string;
}

export async function send_request({ movieId, text, rating }: request_type)
{
  const response = await fetch("/api/reviews/post", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      movieId,
      reviewText: text,
      rating,
    }),
  });

  if (!response.ok) {
    const result: ReviewsResponse = await response.json();
    throw new Error(result.error || "Request failed");
  }
}

export async function recive_response(url: string, movieId: number | null, page: number, limit: number)
{
  const params = new URLSearchParams({ movie: String(movieId), page: String(page), limit: String(limit)});

  const response = await fetch(`${url}?${params}`);

  const result: ReviewsResponse = await response.json();

  if (!response.ok)
    throw new Error(result.error || "Request failed");

  return result;
}