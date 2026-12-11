import { useEffect, useState } from "react";
import {getMovieDetails, getMovieCredits } from "../services/tmdbApi";
import type {Stars, MovieDetails, CastMember } from "../types/movie.types";
import { getStars } from "../services/movieActions";


export function useMovieDetails(movieId: number | null) {

  const [details, setDetails] = useState<MovieDetails | null>(null);
  const [cast, setCast] = useState<CastMember[]>([]);
  const [stars, setStars] = useState<Stars | null>(null)

  function  isRefresh()
  {
    if(movieId == null) return 
    getStars(movieId).
      then(setStars)
      .catch(()=>{});
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setDetails(null);
    if (movieId === null) return;

    getMovieDetails(movieId)
    .then(setDetails)
    .catch(()=>{});

    getMovieCredits(movieId)
    .then(setCast)
    .catch(()=>{});

  }, [movieId]);

  return { details, cast , stars, isRefresh};
}

