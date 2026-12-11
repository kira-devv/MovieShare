import { useEffect, useState } from "react";
import * as api from "../services/movieActions";

export function useMovieStatus(movieId: number | null) {
  const [favorite, setFavorite] = useState(false);
  const [watched, setWatched] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setFavorite(false);
    setWatched(false);
    if (movieId === null) return;

    api.isFavorite(movieId).then((r) => setFavorite(r.success))
          .catch(()=>{});

    api.isWatched(movieId).then((r) => setWatched(r.success))
          .catch(()=>{});
  }, [movieId]);

  async function changeFavorite() {
    if (movieId === null) return;
    if (favorite) {
      await api.removeFavorite(movieId);
      setFavorite(false);
    } else {
      await api.addFavorite(movieId);
      setFavorite(true);
      setWatched(true);
    }
  }

  async function changeWatched() {
    if (movieId === null) return;
    if (watched) {
      await api.removeWatched(movieId);
      setWatched(false);
      setFavorite(false);
    } else {
      await api.addWatched(movieId);
      setWatched(true);
    }
  }

  return { favorite, watched, changeFavorite, changeWatched };
}
