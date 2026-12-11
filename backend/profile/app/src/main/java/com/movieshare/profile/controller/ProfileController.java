package com.movieshare.profile.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.movieshare.profile.model.ProfileUserDetails;
import com.movieshare.profile.model.UserProfile;
import com.movieshare.profile.service.*;
import com.movieshare.profile.exception.NotFoundException;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    @Autowired
    private UserProfileService userProfileService;
    
    @GetMapping("/me")
    public UserProfile getCurrentUserProfileData(Authentication authentication) {
            
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        return userProfileService.getUserProfile(userDetails.getUsername()).orElseThrow(() -> new NotFoundException("User profile not found"));
    }

    @GetMapping("/{username}")
    public UserProfile getUserProfileData(@PathVariable("username") String username) {
        
        return userProfileService.getUserProfile(username).orElseThrow(() -> new NotFoundException("User profile not found"));
    }

}