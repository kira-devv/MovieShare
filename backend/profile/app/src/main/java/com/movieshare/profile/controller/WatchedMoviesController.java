package com.movieshare.profile.controller;

import com.movieshare.profile.model.Response;
import com.movieshare.profile.service.FavoriteMovieService;
import com.movieshare.profile.service.UserProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.movieshare.profile.model.ProfileUserDetails;

@RestController
@RequestMapping("/api/profile/watched-movies")
public class WatchedMoviesController {
    
    @Autowired
    private FavoriteMovieService favoriteMovieService;

    @Autowired
    private UserProfileService userProfileService;

    @GetMapping({"/{movieId}"})
    public ResponseEntity<Response> isWatched(@PathVariable("movieId") Long movieId, Authentication authentication) {
        
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        boolean result = userProfileService.isWatched(userDetails.getUsername(), movieId);

        return ResponseEntity.ok(new Response(result, "movie already watched: " + result));
    }

    @PostMapping("/{movieId}")
    public ResponseEntity<Response> addWatchedMovie(@PathVariable("movieId") Long movieId, Authentication authentication) {
        
        favoriteMovieService.isValidMovie(movieId);
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.addWatchedMovie(userDetails.getUsername(), movieId);

        return ResponseEntity.ok(new Response(true, "Watched movie added successfully"));
    }

    @DeleteMapping("/{movieId}")
    public ResponseEntity<Response> removeWatchedMovie(@PathVariable("movieId") Long movieId, Authentication authentication) {
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.removeWatchedMovie(userDetails.getUsername(), movieId);
        userProfileService.removeFavoriteMovie(userDetails.getUsername(), movieId); 
        return ResponseEntity.ok(new Response(true, "Watched movie removed successfully"));
    }

    @DeleteMapping
    public ResponseEntity<Response> removeAllWatchedMovies(Authentication authentication) {
        
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.removeAllWatchedMovies(userDetails.getUsername());
        userProfileService.removeAllFavoriteMovies(userDetails.getUsername());
        return ResponseEntity.ok(new Response(true, "All watched movies removed successfully"));
    }
}