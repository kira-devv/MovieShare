import { FALBACK_IMG, posterUrl } from "../services/tmdbApi";
import type { Movie } from "../types/movie.types";
import {FaStar} from "react-icons/fa";

interface Props {
  movie: Movie;
  uptId: (id: number) => void;
}

export function MovieCard({ movie, uptId }: Props) {
  const image = posterUrl(movie.poster_path);

  const year = (movie.release_date??"").slice(0, 4);

  return (
    <button className="text-left" onClick={() => uptId(movie.id)}>
      <div className="aspect-[2/3] rounded-lg overflow-hidden"> {/* // aspect-[2 (w)/3 (h)], overflow-hidden ensures that any content that overflows the div is hidden */}
        <img src={image} alt={movie.title} 
        onError={(e)=>{
          if(!e.currentTarget.src.endsWith(FALBACK_IMG)){
            e.currentTarget.src = FALBACK_IMG;
          }
        }}
        className="w-full h-full object-cover" />
      </div>
      <p className="mt-2 text-sm truncate">{movie.title}</p>
      <div className="flex gap-1">
        {year && <>{year} . </>}<FaStar size={16} color="#ffd700" />  {movie.vote_average.toFixed(1)}
      </div>
          
    </button>
  );
}
