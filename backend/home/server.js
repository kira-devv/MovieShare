import express from "express";
import cookieParser from "cookie-parser";
import jwt from "jsonwebtoken";

const app = express();
app.use(cookieParser());

const TMDB_API_KEY = process.env.TMDB_API_KEY
const TMDB_URL = "https://api.themoviedb.org/3";
const JWT_SECRT = process.env.JWT_ACCESS_SECRET; 


if(!TMDB_API_KEY || TMDB_API_KEY.trim() === ""){
  throw new Error("TMDB KEY not found");

}

if (!JWT_SECRT || JWT_SECRT.trim() === "") {
  throw new Error("JWT_ACCESS_SECRET not found");
}

//verify JWT 
function getUser(req) {
  try {
    return jwt.verify(req.cookies.auth_token, JWT_SECRT, { algorithms: ["HS256"] });
  } catch {
    return null;
  }
}


async function tmdbFetch(path) {
  const separator = path.includes("?") ? "&" : "?";
  const response = await fetch(`${TMDB_URL}${path}${separator}api_key=${TMDB_API_KEY}`);
  if (!response.ok){
    const err = new Error("TMDB failed");
    err.status = response.status;
    throw err;
  } 
  return response.json(); 
}


function checkPage(req) {
  let page = Number(req.query.page);

  if (!Number.isInteger(page) || page < 1 ) {
    page = 1;
  }
  if (page > 500) {
    page = 500;
  }
  return page;
}

function pageResponse(data) {
  let totalPages = data.total_pages;

  if (totalPages > 500) {
    totalPages = 500;
  }

  return {
    results: data.results,
    totalPages: Math.max(1, totalPages || 1)
  };
}

//regex , movie id should be a digits and nothing else
function checkId(req){
    const id = req.params.id;
    return /^\d+$/.test(id) ? id : null;
}
//years should be 4 digits
function checkYears(req){
    const year = String(req.query.year || "");
    return /^\d{4}$/.test(year) ? year : "";
}

function checkGenreId(req){
    const genrId = Number(req.query.genreId);
    return Number.isInteger(genrId) && genrId > 0 ? genrId : 0;
}
function checkRatting(req){
    const rating = Number(req.query.minRating);
    return rating > 0 && rating <= 9 ? rating : 0;
}
function checkSort(req){
  const allowed = ["popularity.desc", "vote_average.desc", "vote_average.asc"];
  return allowed.includes(req.query.sortBy) ? req.query.sortBy : "popularity.desc";  
}
app.get("/api/tmdb/genres", async (req, res) => {

  if (!getUser(req))
    return res.status(401).json({ error: "unauthenticated" });
  
  try {
    const data = await tmdbFetch("/genre/movie/list");
    res.json(data.genres);
  } catch (error){
    res.status(502).json({ error: "Failed to load genres." });
  }
});



app.get("/api/tmdb/search", async (req, res) => {
  
  if (!getUser(req)){
    return res.status(401).json({ error: "unauthenticated" });
  }
  try {
    const query = String(req.query.query || "").trim();
    
    if (!query || query.length > 100){
      return res.status(400).json({
          error: "Search must be 1 to 100 characters."
      })
    };

    const genreId = checkGenreId(req);
    const year = checkYears(req);
    const minRating = checkRatting(req);
    const sortBy = checkSort(req);
    const page = checkPage(req);

    //put all results in one array that i can paginate
    let movies = [];
    for (let p = 1; p <= 10; p++) {

      const params = new URLSearchParams({ query, page: String(p) });
      const data = await tmdbFetch("/search/movie?" + params.toString());
      movies = movies.concat(data.results);

      if (p >= data.total_pages) {
        break;
      }
    }

    movies = movies.filter((movie, i) => movies.findIndex((m) => m.id === movie.id) === i); // filter the duplicate

    if (genreId){
      movies = movies.filter((movie) => movie.genre_ids.includes(genreId));
    }
    if (year){ 
      movies = movies.filter((movie) => movie.release_date && movie.release_date.startsWith(year));
    }
    if (minRating){
      movies = movies.filter((movie) => movie.vote_average >= minRating);
    }
    if (minRating || sortBy !== "popularity.desc"){
        movies = movies.filter((movie) => movie.vote_count >= 50)
    }
    if (sortBy === "vote_average.desc"){
      movies.sort((a, b) => b.vote_average - a.vote_average);
    }
    else if (sortBy === "vote_average.asc"){
      movies.sort((a, b) => a.vote_average - b.vote_average);
    }
    else{
      movies.sort((a, b) => b.popularity - a.popularity);
    }

    // Pagination: send only the 20 movies of the asked page
    const PAGE_SIZE = 20;
    const totalPages = Math.max(1, Math.ceil(movies.length / PAGE_SIZE));
    const start = (page - 1) * PAGE_SIZE;

    res.json({
      results: movies.slice(start, start + PAGE_SIZE),
      totalPages: totalPages,
    });
  } catch (error) {
    res.status(502).json({ 
      error: "Failed to search movies." 
    });
  }
});



app.get("/api/tmdb/discover", async (req, res) => {

  if (!getUser(req)){
    return res.status(401).json({ error: "unauthenticated" });
  }
  const genreId = checkGenreId(req);
  const year = checkYears(req);
  const minRating = checkRatting(req);

  let sortBy = checkSort(req);

  let path = "/discover/movie?sort_by=" + sortBy;
  path += "&page=" + checkPage(req);

  if (genreId) {
    path += "&with_genres=" + genreId;
  }

  if (year) {
    path += "&primary_release_year=" + year;
  }

  if (minRating) {
    path += "&vote_average.gte=" + minRating;
  }

  if (minRating || sortBy !== "popularity.desc") {
    path += "&vote_count.gte=50";
  }

  try {
    const data = await tmdbFetch(path);
    const result = pageResponse(data);

    res.json(result);
  } catch (error) {
    res.status(502).json({
      error: "Failed to discover movies"
    });
  }
});

app.get("/api/tmdb/movies/:id", async (req, res) => {
  
  if (!getUser(req)){
    return res.status(401).json({ error: "unauthenticated" });
  }
  if(!checkId(req)){
        return res.status(400).json({error : "invalid movie id"})
  }
  try {
    res.json(await tmdbFetch(`/movie/${req.params.id}`));
  } catch (error){
      if (error.status === 404)
        return res.status(404).json({ error: "Movie not found" });
      res.status(502).json({ 
        error: "Failed to load movie details"
    });
  }
});

app.get("/api/tmdb/movies/:id/credits", async (req, res) => {
  
  if (!getUser(req)) {
    return res.status(401).json({ error: "unauthenticated" });
  }
  if(!checkId(req)){
        return res.status(400).json({error : "invalid movie id"})
  }
  try {
    const data = await tmdbFetch(`/movie/${req.params.id}/credits`);
    res.json((data.cast ?? []).slice(0, 10));
  } catch(error) {
      if (error.status === 404) 
        return res.status(404).json({ error: "Movie not found" });
    res.status(502).json({ 
        error: "Failed to load credits"
    });
  }
});


app.listen(4000, () => console.log(`Backend running on port 4000`));


