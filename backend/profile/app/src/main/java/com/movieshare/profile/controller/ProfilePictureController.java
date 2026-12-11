package com.movieshare.profile.controller;

import java.io.File;
import java.io.IOException;
import java.util.UUID;

import javax.imageio.ImageIO;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import com.movieshare.profile.exception.BadRequestException;
import com.movieshare.profile.model.ProfileUserDetails;
import com.movieshare.profile.model.Response;
import com.movieshare.profile.service.UserProfileService;
import com.movieshare.profile.model.UserProfile;


@RestController
@RequestMapping("/api/profile")
public class ProfilePictureController {
    
    @Autowired
    private UserProfileService userProfileService;

    private void removeOldFile(String oldFilePath) {
        if (oldFilePath != null) {
            File oldFile = new File("/app/uploads/" + oldFilePath);
            if (oldFile.exists()) {
                oldFile.delete();
            }
        }
    }

    @PostMapping("/profile-picture")
    public ResponseEntity<Response> uploadProfilePicture(@RequestPart("profile-picture") MultipartFile file, Authentication authentication) throws IOException{
        
        if (file.isEmpty() || ImageIO.read(file.getInputStream()) == null) {
            throw new BadRequestException("The uploaded file is either empty or not a valid image.");
        }

        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        String filename = UUID.randomUUID().toString();
        File destinationFile = new File("/app/uploads/" + filename);
        UserProfile user = userProfileService.getUserProfile(userDetails.getUsername()).orElse(null);
        String oldFilePath = user != null ? user.getProfilePictureUrl() : null;
        file.transferTo(destinationFile);
        try {
            userProfileService.updateProfilePicture(userDetails.getUsername(), filename);

        } catch (RuntimeException e) {
            destinationFile.delete(); // Clean up the uploaded file if database update fails
            throw e; // Re-throw the exception to be handled by the global exception handler
        }
            
        if (oldFilePath != null) {
            removeOldFile(oldFilePath);
        }

        return ResponseEntity.ok(new Response(true, "Profile picture uploaded successfully"));
    }

    @PostMapping("/background-picture")
    public ResponseEntity<Response> uploadBackgroundPicture(@RequestPart("background-picture") MultipartFile file, Authentication authentication) throws IOException {
        
        if (file.isEmpty() || ImageIO.read(file.getInputStream()) == null) {
            throw new BadRequestException("The uploaded file is either empty or not a valid image.");
        }

        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        String filename = UUID.randomUUID().toString();
        File destinationFile = new File("/app/uploads/" + filename);
        UserProfile user = userProfileService.getUserProfile(userDetails.getUsername()).orElse(null);
        String oldFilePath = user != null ? user.getBackgroundPictureUrl() : null;
        file.transferTo(destinationFile);
        try {
            userProfileService.updateBackgroundPicture(userDetails.getUsername(), filename);
        } catch (RuntimeException e) {
            destinationFile.delete(); // Clean up the uploaded file if database update fails
            throw e; // Re-throw the exception to be handled by the global exception handler
        }
        
        if (oldFilePath != null) {
            removeOldFile(oldFilePath);
        }

        return ResponseEntity.ok(new Response(true, "Background picture uploaded successfully"));
    }
}
