import { useMovieDetails } from "../hooks/useMovieDetails";
import { useMovieStatus } from "../hooks/useMovieStatus";
import { FALBACK_IMG ,posterUrl, profileUrl } from "../services/tmdbApi";
import Content from "../../Reviews/component/Content";
import { FaEye, FaCheck, FaHeart , FaStar} from "react-icons/fa";

interface Props {
  movieId: number | null;
  idNull: () => void;
}
const style = "flex gap-2 p-3 rounded-lg border border-white/10"

export function MovieDetailsModal({ movieId, idNull: idNull }: Props) {
  const { details, cast, stars, isRefresh  } = useMovieDetails(movieId);
  const { favorite, watched, changeFavorite, changeWatched } = useMovieStatus(movieId);

  
  if (movieId === null) return null;

  return (
    // <div className="minimal-scrollbar fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
    <div className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4" onClick={idNull}>

      <div
        className="bg-[#080b10] text-white rounded-xl w-full max-w-3xl max-h-[85dvh] overflow-y-auto p-6" // max-h-[85dvh] sets the maximum height of the modal to 85% of the viewport height, overflow-y-auto allows vertical scroll if the content skip the max height
        onClick={(e) => e.stopPropagation()}
      >
        <button className="float-right color-white border border-white/10 p-2" onClick={idNull}>x</button>

        {!details ? (
          <p>Loading...</p>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row gap-6">      {/* flex-col for small screens, flex-row for larger screens, gap-6 adds spacing between the children */}
              <img src={posterUrl(details.poster_path)}   
                alt={details.title} className="max-w-xs"
                onError={(e)=>{
                  if(!e.currentTarget.src.endsWith(FALBACK_IMG)){
                    e.currentTarget.src = FALBACK_IMG;
                  }
              }}/>

              <div>
                <h2 className="text-2xl mb-2">{details.title}</h2>
                <div className="flex gap-5">
                  <p className="flex gap-1 mb-5"><FaStar size={24} color="#ffd700" />{details.vote_average.toFixed(1)}</p>
                  {stars ? <p className="flex gap-1 mb-5"><FaStar size={24} color="#f92a22" />{stars.stars.toFixed(1)}</p> : <p> loading... </p>}
                </div>


                <div className="flex gap-3 mb-4">
                  <button
                    onClick={changeFavorite}
                     className={`${style} ${favorite ? "bg-[#e50914]" : ""}`}
                  >
                    {favorite ?  <><FaHeart/> In Favorites </> : <> <FaHeart/> Add to Favorites </> }
                  </button>
                  <button
                    onClick={changeWatched}
                    className={`${style} ${watched ? "bg-green-700" : ""}`}
                  >
                    {watched ? <><FaCheck /> Watched </> : <><FaEye/> Mark as Watched</> }
                  </button>
                </div>

                <p className="mb-4">{details.overview}</p>

                <h3 className="mb-2">Cast</h3>
                <div className="flex flex-wrap gap-3">
                  {cast.slice(0, 6).map((person) => (
                    <div key={person.id} className="w-20 text-center text-xs">
                         <img src={profileUrl(person.profile_path)}         
                         onError={(e)=>{
                                   if(!e.currentTarget.src.endsWith(FALBACK_IMG)){
                                     e.currentTarget.src = FALBACK_IMG;
                                   }
                                 }} 
                        alt={person.name} 
                         className="w-16 h-16 rounded-full object-cover mx-auto" /> 
                      <p>{person.name}</p>
                    </div>
                  ))}
                
                </div>
              </div>
            </div>
            
            <Content isRefresh={isRefresh} PmovieId={movieId}/>
          </>
        )}
      </div>
    </div>
  );
}

