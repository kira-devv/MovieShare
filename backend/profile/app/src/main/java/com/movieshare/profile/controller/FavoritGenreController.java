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
@RequestMapping("/api/profile/favorite-genres")
public class FavoritGenreController {

    @Autowired
    private FavoriteGenreService favoriteGenreService;

    @Autowired
    private UserProfileService userProfileService;

    @GetMapping
    public DataPage<String> getAllFavoriteGenres(
        @RequestParam("page") @Min(0) @Max(100) int page, 
        @NotNull @NotBlank @RequestParam(name = "username", defaultValue = "me") String username, 
        Authentication authentication) {
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        String user = userDetails.getUsername();
        if (!username.equals("me"))
            user = username;
        return favoriteGenreService.getFavoriteGenresPage(user, page);
    }

    @GetMapping("/search")
    public List<String> searchGenre(@RequestParam("genre") String genreName) {
        return favoriteGenreService.searchGenre(genreName).stream().limit(6).toList();
    }
    
    @PostMapping("/{genre}")
    public ResponseEntity<Response> addFavoriteGenre(@PathVariable("genre") String genre, Authentication authentication) {
        
        favoriteGenreService.isValidGenre(genre);
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.addFavoriteGenre(userDetails.getUsername(), genre);

        return ResponseEntity.ok(new Response(true, "Favorite genre added successfully"));
    }

    @DeleteMapping("/{genre}")
    public ResponseEntity<Response> removeFavoriteGenre(@PathVariable("genre") String genre, Authentication authentication) {
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.removeFavoriteGenre(userDetails.getUsername(), genre);
        return ResponseEntity.ok(new Response(true, "Favorite genre removed successfully"));
    }

    @DeleteMapping
    public ResponseEntity<Response> removeAllFavoriteGenres(Authentication authentication) {
        
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.removeAllFavoriteGenres(userDetails.getUsername());
        return ResponseEntity.ok(new Response(true, "All favorite genres removed successfully"));
    }
}
