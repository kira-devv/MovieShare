import { useEffect, useState } from "react";
import { searchMovies, discoverMovies } from "../services/tmdbApi";
import type { Movie, Filters } from "../types/movie.types";

export function useMovies(filters: Filters, page: number) {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [waiting, setWaiting] = useState(true);

  useEffect(() => {
    let ignore = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setWaiting(true);

    const timer = setTimeout(() => {
      const text = filters.searchText.trim();
      const request = text
        ? searchMovies({ ...filters, searchText: text }, page)
        : discoverMovies(filters, page);

      request
        .then((data) => {
          if (ignore) return;
          setMovies(data.results);
          setTotalPages(Math.max(1, data.totalPages))
        })
        .catch(() => {
          if (ignore) return;
          
          setMovies([]);
          setTotalPages(1);
        })
        .finally(() => {
          if (!ignore)
            setWaiting(false);
          });
    }, filters.searchText ? 400 : 0);

    return () => { 
      ignore = true;
      clearTimeout(timer); 
    };

  }, [filters, page]);

  return { movies, totalPages, waiting };
}