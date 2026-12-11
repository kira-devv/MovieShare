package com.movieshare.profile.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.PutMapping;
import com.movieshare.profile.model.ProfileUserDetails;
import com.movieshare.profile.model.Response;
import com.movieshare.profile.service.UserProfileService;
import jakarta.validation.constraints.Size;
import jakarta.validation.constraints.Pattern;

@RestController
@RequestMapping("/api/profile/basic-data")
public class ProfileBasicDataController {

    @Autowired
    private UserProfileService userProfileService;

    @PutMapping("/firstName")
    public ResponseEntity<Response> updateFirstName(@Pattern(regexp = "^[a-zA-Z0-9_]{4,20}$") @RequestParam("firstName") String firstName, Authentication authentication) {
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.updateFirstName(userDetails.getUsername(), firstName);
        return ResponseEntity.ok(new Response(true, "First name updated successfully"));
    }

    @PutMapping("/lastName")
    public ResponseEntity<Response> updateLastName(@Pattern(regexp = "^[a-zA-Z0-9_]{4,20}$") @RequestParam("lastName") String lastName, Authentication authentication) {
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.updateLastName(userDetails.getUsername(), lastName);
        return ResponseEntity.ok(new Response(true, "Last name updated successfully"));
    }

    @PutMapping("/bio")
    public ResponseEntity<Response> updateBio(@Size(max = 100) @RequestParam("bio") String bio, Authentication authentication) {
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        userProfileService.updateBio(userDetails.getUsername(), bio);
        return ResponseEntity.ok(new Response(true, "Bio updated successfully"));
    }
}