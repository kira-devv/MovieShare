import type {Filters } from "../types/movie.types";

export const FALBACK_IMG = "/No_image_poster.png"
export function posterUrl(path: string | null) {
  return path ? `https://image.tmdb.org/t/p/w342${path}` : FALBACK_IMG;
}

export function profileUrl(path: string | null) {
  return path ? `https://image.tmdb.org/t/p/w185${path}` : FALBACK_IMG;
}

async function getJson(path: string) {
    const response = await fetch(`/api/tmdb${path}`);

    if (!response.ok) {
      throw new Error(`Request failed: ${response.status}`);
    }

    const data = await response.json();

    return data;

  
}

export function getGenres(){
  return getJson("/genres");
}

export function searchMovies(filters: Filters, page: number){
  const params = new URLSearchParams(
    {
      query: filters.searchText,
      page: String(page),
      sortBy: filters.sortBy
    });

  if (filters.genreId) 
    params.set("genreId", String(filters.genreId));
  
  if (filters.year) 
    params.set("year", filters.year);

  if (filters.minRating) 
    params.set("minRating", String(filters.minRating))

  return getJson(`/search?${params}`);
}


export function discoverMovies(filters: Filters, page: number){

  const params = new URLSearchParams(
    { 
      page: String(page),
      sortBy: filters.sortBy 
    });

  if (filters.genreId) 
    params.set("genreId", String(filters.genreId));

  if (filters.year) 
    params.set("year", filters.year);

  if (filters.minRating)
    params.set("minRating", String(filters.minRating));

  return getJson(`/discover?${params}`);

}

export function getMovieDetails(id: number){

  return getJson(`/movies/${id}`);
}

export function getMovieCredits(id: number){

  return getJson(`/movies/${id}/credits`);
}

