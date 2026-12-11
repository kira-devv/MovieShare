package com.movieshare.profile.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import jakarta.validation.constraints.*;
import com.movieshare.profile.model.*;
import com.movieshare.profile.service.*;

@RestController
@RequestMapping("/api/profile/favorite-movies")
public class FavoriteMovieController {
    
    @Autowired
    private FavoriteMovieService favoriteMovieService;

    @Autowired
    private UserProfileService userProfileService;

    @GetMapping
    public DataPage<MovieData> getFavoriteMoviesPage(
        @RequestParam("page") @Min(0) @Max(100) int page, 
        @NotNull @NotBlank @RequestParam(name = "username", defaultValue = "me") String username, 
        Authentication authentication) {
        
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        String user = userDetails.getUsername();
        if (!username.equals("me"))
            user = username;
        return favoriteMovieService.getFavoriteMoviesPage(user, page);
    }

    @GetMapping("/search")
    public List<MovieData> searchMovie(@RequestParam("movie") String movieName) {
        return favoriteMovieService.searchMovie(movieName).stream().limit(6).toList();
    }

    @PostMapping("/stats")
    public List<MovieData> getListOfMoviesDataForStats(@RequestBody List<Long> movieIds) {
        return favoriteMovieService.getAllMoviesData(movieIds);
    }

    @PostMapping("/all")
    public List<MovieData> getListOfMoviesData(@RequestBody List<Long> movieIds) {
        return favoriteMovieService.getMoviesData(movieIds).stream().limit(4).toList();
    }

    @GetMapping("/{movieId}")
    public ResponseEntity<Response> isFavorite(@PathVariable("movieId") Long movieId, Authentication authentication) {
        
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        boolean isFavorite = userProfileService.isFavorite(userDetails.getUsername(), movieId);

        return ResponseEntity.ok(new Response(isFavorite, "movie already in favorites: " + isFavorite));
    }

    @PostMapping("/{movieId}")
    public ResponseEntity<Response> addFavoriteMovie(@PathVariable("movieId") Long movieId, Authentication authentication) {
        
        favoriteMovieService.isValidMovie(movieId);
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.addWatchedMovie(userDetails.getUsername(), movieId);
        userProfileService.addFavoriteMovie(userDetails.getUsername(), movieId);

        return ResponseEntity.ok(new Response(true, "Favorite movie added successfully"));
    }

    @DeleteMapping("/{movieId}")
    public ResponseEntity<Response> removeFavoriteMovie(@PathVariable("movieId") Long movieId, Authentication authentication) {
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.removeFavoriteMovie(userDetails.getUsername(), movieId);
        return ResponseEntity.ok(new Response(true, "Favorite movie removed successfully"));
    }

    @DeleteMapping
    public ResponseEntity<Response> removeAllFavoriteMovies(Authentication authentication) {
        
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.removeAllFavoriteMovies(userDetails.getUsername());
        return ResponseEntity.ok(new Response(true, "All favorite movies removed successfully"));
    }
}
