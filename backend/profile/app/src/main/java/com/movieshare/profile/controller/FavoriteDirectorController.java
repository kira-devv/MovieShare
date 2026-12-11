package com.movieshare.profile.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.RequestBody;

import com.movieshare.profile.model.PersonData;
import com.movieshare.profile.model.ProfileUserDetails;
import com.movieshare.profile.model.Response;
import com.movieshare.profile.service.FavoriteDirectorService;
import com.movieshare.profile.service.UserProfileService;
import jakarta.validation.constraints.*;
import com.movieshare.profile.model.DataPage;

@RestController
@RequestMapping("/api/profile/favorite-directors")
public class FavoriteDirectorController {
    
    @Autowired
    private FavoriteDirectorService favoriteDirectorService;

    @Autowired
    private UserProfileService userProfileService;

    @GetMapping
    public DataPage<PersonData> getFavoriteDirectorsPage(
        @RequestParam("page") @Min(0) @Max(100) int page, 
        @NotNull @NotBlank @RequestParam(name ="username", defaultValue = "me") String username, 
        Authentication authentication) {

        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        String user = userDetails.getUsername();
        if (!username.equals("me"))
            user = username;
        return favoriteDirectorService.getFavoriteDirectorsPage(user, page);
    }

    @GetMapping("/search")
    public List<PersonData> searchDirector(@RequestParam("director") String directorName) {
        return favoriteDirectorService.searchDirector(directorName).stream().limit(6).toList();
    }

    @PostMapping("/all")
    public List<PersonData> getListOfDirectorsData(@RequestBody List<Long> directorIds) {
        return favoriteDirectorService.getDirectorsData(directorIds).stream().limit(4).toList();
    }

    @PostMapping("/{directorId}")
    public ResponseEntity<Response> addFavoriteDirector(@PathVariable("directorId") Long directorId, Authentication authentication) {
        
        favoriteDirectorService.isValidDirector(directorId);
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.addFavoriteDirector(userDetails.getUsername(), directorId);

        return ResponseEntity.ok(new Response(true, "Favorite director added successfully"));
    }

    @DeleteMapping("/{directorId}")
    public ResponseEntity<Response> removeFavoriteDirector(@PathVariable("directorId") Long directorId, Authentication authentication) {
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.removeFavoriteDirector(userDetails.getUsername(), directorId);
        return ResponseEntity.ok(new Response(true, "Favorite director removed successfully"));
    }

    @DeleteMapping
    public ResponseEntity<Response> removeAllFavoriteDirectors(Authentication authentication) {
        
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.removeAllFavoriteDirectors(userDetails.getUsername());
        return ResponseEntity.ok(new Response(true, 
            "All favorite directors removed successfully"));
    }
}
