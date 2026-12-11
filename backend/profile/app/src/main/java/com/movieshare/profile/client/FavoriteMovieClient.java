package com.movieshare.profile.client;

import org.springframework.data.domain.Page;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.movieshare.profile.config.FeignClientConfig;
import com.movieshare.profile.global.FeignErrorDecoder;
import com.movieshare.profile.model.MovieData;
import com.movieshare.profile.model.TmdbSearchResponse;

@FeignClient(name = "movie-service", url = "${tmdb.url}", configuration = FeignClientConfig.class)
public interface FavoriteMovieClient {
    
    @GetMapping("/3/movie/{movie_id}")
    MovieData findMovieById(@PathVariable("movie_id") Long movieId);
    
    @GetMapping("/3/search/movie")
    TmdbSearchResponse<MovieData> searchMovie(@RequestParam("query") String movieName);
}