import type { Genre, Filters as FiltersType } from "../types/movie.types";

interface Props {
  genres: Genre[];
  filters: FiltersType;
  FilterUpt: (changes: Partial<FiltersType>) => void; // function to update the filters state in the parent component
}

const currentYear = new Date().getFullYear();
// i use built-in JavaScript that creates a new array
const years = Array.from({ length: currentYear - 1878 + 1 }, (element, i) => currentYear - i);  
const ratings = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const style = "bg-[#161616] border border-white/10 text-white rounded-lg px-3 py-2";
const scrol = "overflow-y-scroll [scrollbar-width:thin] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-thumb]:bg-[#621b18]";

export function Filters({ genres, filters, FilterUpt }: Props) {
  return (
    <div className="mb-6">
      <input
        className={`${style} w-full mb-4`}    // to get all the widthd x 
        placeholder="Search movies by title..."
        maxLength={100}
        value={filters.searchText}
        onChange={(e) => FilterUpt({ searchText: e.target.value })} //get the value of the input and update the filters state in the parent component
      />

      <div className="flex gap-3 flex-wrap">  

        <select
          className= {`${style} ${scrol}`} 
          value={filters.genreId} 
          onChange={(e) => FilterUpt({ genreId: e.target.value ? Number(e.target.value) : 0 })}
        >
              <option value={0}>All Genres</option>
              {genres.map((g) => (
                <option key={g.id} value={g.id}>{g.name}</option> // key  identify option uniquely,value determines the actual value associated with an option
              ))}
        </select>

        <select 
          className= {`${style} ${scrol}`} 
          value={filters.year} 
          onChange={(e) => FilterUpt({ year: e.target.value })}
        >
              <option value="">All Years</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
        </select>

        <select
          className={style}
          value={filters.minRating}
          onChange={(e) => FilterUpt({ minRating: Number(e.target.value) })}
        >
              {ratings.map((r) => (
                <option key={r} value={r}>{r === 0 ? "Any Rating" : `${r}+ Rating`}</option>
              ))}
        </select>

        <select className={style} 
            value={filters.sortBy}
            onChange={(e) => FilterUpt({ sortBy: e.target.value })}
        >
              <option value="popularity.desc">Sort: Popular</option>
              <option value="vote_average.desc">Rating: High to Low</option>
              <option value="vote_average.asc">Rating: Low to High</option>
            
        </select>
      </div>
    </div>
  );
}
