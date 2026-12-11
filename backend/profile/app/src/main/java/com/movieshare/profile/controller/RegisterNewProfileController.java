package com.movieshare.profile.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;
import com.movieshare.profile.service.UserProfileService;

import jakarta.validation.Valid;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.http.ResponseEntity;
import org.springframework.beans.factory.annotation.Autowired;
import com.movieshare.profile.model.*;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.ResponseBody;
import org.springframework.security.core.Authentication;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.RequestHeader;

@Controller
@RequestMapping("/api/profile/register")
public class RegisterNewProfileController {

    @Autowired
    private UserProfileService userProfileService;

    @Value("${internal.api.key}")
    private String internalApiKey;
    
    @PostMapping
    @ResponseBody
    public ResponseEntity<Response> registerNewProfile(@RequestBody @Valid UserProfileRegisterDTO newProfile, @RequestHeader("INTERNAL_API_KEY") String internalApiKey, Authentication authentication) {
        ProfileUserDetails loggedInUser = (ProfileUserDetails) authentication.getPrincipal();
        if (!newProfile.getUsername().equals(loggedInUser.getUsername()) || !internalApiKey.equals(this.internalApiKey)) {
            return ResponseEntity.status(403).body(new Response(false, "Forbidden: you can't register a profile."));
        }
        userProfileService.createUserProfile(newProfile);
        return ResponseEntity.ok(new Response(true, "User profile created successfully."));
    }
}