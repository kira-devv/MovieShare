export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface MovieDetails {
  id: number;
  title: string;
  overview: string;
  poster_path: string | null;
  vote_average: number;
}

export interface CastMember {
  id: number;
  name: string;
  profile_path: string | null;
}

export interface MoviesPage {
  results: Movie[];
  totalPages: number;
}

export interface Filters {
  searchText: string;
  sortBy: string;
  genreId: number;
  year: string;
  minRating: number;
}


export interface Stars{
  stars: number;
}