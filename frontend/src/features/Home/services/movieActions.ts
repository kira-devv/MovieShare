async function call(method: "GET" | "POST" | "DELETE", path: string) {
  const res = await fetch(`/api/profile${path}`, { method });
  if (!res.ok) throw new Error(`Request failed: ${res.status}`);

  const data  = res.json();
  return data;
}

export const isFavorite = (id: number) => call("GET", `/favorite-movies/${id}`);
export const addFavorite = (id: number) => call("POST", `/favorite-movies/${id}`);
export const removeFavorite = (id: number) => call("DELETE", `/favorite-movies/${id}`);

export const isWatched = (id: number) => call("GET", `/watched-movies/${id}`);
export const addWatched = (id: number) => call("POST", `/watched-movies/${id}`);
export const removeWatched = (id: number) => call("DELETE", `/watched-movies/${id}`);


export async function getStars(id: number){
    const url = `/api/reviews/rating/${id}`;
    const res = await fetch(url); 
    if (!res.ok) {
        throw new Error(`failed ${res.status}`);
    }
    return res.json()
}