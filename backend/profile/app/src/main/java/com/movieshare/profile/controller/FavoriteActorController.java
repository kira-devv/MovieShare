package com.movieshare.profile.controller;

import java.util.List;
import jakarta.validation.constraints.*;
import com.movieshare.profile.model.DataPage;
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
import com.movieshare.profile.service.*;

@RestController
@RequestMapping("/api/profile/favorite-actors")
public class FavoriteActorController {
    
    @Autowired
    private FavoriteActorService favoriteActorService;

    @Autowired
    private UserProfileService userProfileService;

    @GetMapping
    public DataPage<PersonData> getFavoriteActorsPage(
        @RequestParam("page") @Min(0) @Max(100) int page, 
        @NotBlank @NotNull @RequestParam(name = "username", defaultValue = "me") String username, 
        Authentication authentication) {
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        String user = userDetails.getUsername();
        if (!username.equals("me"))
            user = username;
        return favoriteActorService.getFavoriteActorsPage(user, page);
    }

    @GetMapping("/search")
    public List<PersonData> searchActor(@RequestParam("actor") String actorName) {
        return favoriteActorService.searchActor(actorName).stream().limit(6).toList();
    }

    @PostMapping("/all")
    public List<PersonData> getListOfActorsData(@RequestBody List<Long> actorIds) {
        return favoriteActorService.getActorsData(actorIds).stream().limit(4).toList();
    }

    @PostMapping("/{actorId}")
    public ResponseEntity<Response> addFavoriteActor(@PathVariable("actorId") Long actorId, Authentication authentication) {
        
        favoriteActorService.isValidActor(actorId);
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.addFavoriteActor(userDetails.getUsername(), actorId);

        return ResponseEntity.ok(new Response(true, "Favorite actor added successfully"));
    }

    @DeleteMapping("/{actorId}")
    public ResponseEntity<Response> removeFavoriteActor(@PathVariable("actorId") Long actorId, Authentication authentication) {
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.removeFavoriteActor(userDetails.getUsername(), actorId);
        return ResponseEntity.ok(new Response(true, "Favorite actor removed successfully"));
    }

    @DeleteMapping
    public ResponseEntity<Response> removeAllFavoriteActors(Authentication authentication) {
        
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.removeAllFavoriteActors(userDetails.getUsername());
        return ResponseEntity.ok(new Response(true, "All favorite actors removed successfully"));
    }
}
