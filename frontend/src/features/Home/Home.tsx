import { useEffect, useState } from "react";
import { getGenres } from "./services/tmdbApi";
import { useMovies } from "./hooks/useMovies";
import { Filters } from "./components/Filters";
import { MovieCard } from "./components/MovieCard";
import { MovieDetailsModal } from "./components/MovieDetailsModal";
import type { Filters as FiltersType, Genre } from "./types/movie.types";
import { Link } from "react-router";

const DEFAULT_FILTERS: FiltersType = {
  searchText: "",
  sortBy: "popularity.desc",
  genreId: 0,
  year: "",
  minRating: 0,
};

// Home page with the advanced search module: 

// search, filters, sorting, pagination and the movie details modal.
export default function Home() {
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [genres, setGenres] = useState<Genre[]>([]);

  const { movies, totalPages, waiting } = useMovies(filters, page);   // get the movies, total pages, and loading state from the useMovies hook based on the current filters and page number

  useEffect(() => {
    getGenres().then(setGenres)
    .catch(() => {});
  }, []);

  // Any filter change goes back to page 1
  function updateFilters(changes: Partial<FiltersType>) { //this function updates the filters state with the changes passed in and resets the page number to 1
    setFilters({ ...filters, ...changes });
    setPage(1);
  }
  return (
        //overflow-y-scroll: Always displays a vertical scrollbar, even if there isn't much content and vdh:viewPort height take the full height of the container
      <div className="flex-1 h-dvh overflow-y-scroll minimal-scrollbar bg-[#080b10] text-white px-10 pt-8" >
        
          <Filters genres={genres} filters={filters} FilterUpt={updateFilters} />

          {waiting && <p className="text-center py-20">Loading movies...</p>}
          {!waiting && movies.length === 0 && <p className="text-center py-20">No movies found.</p>}

          <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-5 lg:px-20">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} uptId={setSelectedId} />
            ))}
          </div>


          <div className="sticky bottom-16 md:bottom-0 bg-[#080b10] border-t border-white/10 flex justify-center items-center gap-4 mt-8 py-3">
            <button disabled={page === 1} onClick={() => setPage(page - 1)}>← Previous</button>
            <span>Page {page} of {totalPages}</span>
            <button disabled={page === totalPages} onClick={() => setPage(page + 1)}>Next →</button>
          </div>

          <MovieDetailsModal movieId={selectedId} idNull={() => setSelectedId(null)} />



        <footer className="flex justify-center text-white/60 gap-x-4 px-4 pt-10 pb-25">
          <Link to="/terms">Terms</Link>
          <span>.</span>
          <Link to="/privacy">Privacy</Link>
          <span>.</span>
          <span>© 2026 MovieShare</span>
          <span>.</span>
          <span>Data from TMDB</span>
        </footer>
      </div>

  )} 


