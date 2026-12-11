package com.movieshare.profile.controller;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.web.bind.annotation.*;
import com.movieshare.profile.model.UserProfileSearchDTO;
import com.movieshare.profile.service.UserProfileService;
import jakarta.validation.constraints.*;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import com.movieshare.profile.exception.BadRequestException;

@RestController
@RequestMapping("/api/profile/search")
public class ProfileSearchController {

    @Autowired
    private UserProfileService userProfileService;

    @GetMapping
    public Page<UserProfileSearchDTO> searchProfiles(
        @NotBlank @Size(max = 20) @RequestParam("query") String searchTerm,
        @Min(0) @RequestParam(defaultValue = "0") int page,
        @RequestParam(defaultValue = "username") String sortBy,
        @RequestParam(defaultValue = "asc") String sortDir
    ) {
        Sort.Direction direction = Sort.Direction.fromOptionalString(sortDir).orElse(Sort.Direction.ASC);
        if (!sortBy.equals("username") && !sortBy.equals("firstName") && !sortBy.equals("lastName")) {
            throw new BadRequestException("Invalid sortBy parameter. Allowed values are: username, firstName, lastName.");
        }
        Pageable pageable = PageRequest.of(page, 10, Sort.by(direction, sortBy));
        searchTerm = searchTerm.trim()
                        .replace("/", "//")
                        .replace("%", "/%")
                        .replace("_", "/_");
        return userProfileService.searchUserProfiles(searchTerm, pageable);
    }
}