package com.movieshare.profile.controller;

import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.security.core.Authentication;
import com.movieshare.profile.model.StatsDTO;
import com.movieshare.profile.service.*;
import com.movieshare.profile.model.ProfileUserDetails;
import com.movieshare.profile.model.ReviewDTO;
import java.util.List;
import com.movieshare.profile.exception.NotFoundException;

@RestController
@RequestMapping("/api/profile/stats")
public class StatsController {

    @Autowired
    ReviewService reviewService;

    @Autowired
    UserProfileService userProfileService;

    @GetMapping
    public StatsDTO getCurrentUserStats(Authentication authentication) {
        ProfileUserDetails userDetails = (ProfileUserDetails) authentication.getPrincipal();
        StatsDTO stats = new StatsDTO();
        List<ReviewDTO> userReviews = reviewService.getReviewsByUser(userDetails.getUsername());
        stats.setRecentReviews(reviewService.getRecentReviewsByUser(userReviews));
        stats.setTopRatedReviews(reviewService.getTopRatingsByUser(userReviews));
        stats.setAverageRating(reviewService.getAverageRatingByUser(userReviews));
        stats.setRatingDistribution(reviewService.getRatingsDistributionByUser(userReviews));
        stats.setTotalReviews(userReviews.size());
        return stats;
    }

    @GetMapping("/{username}")
    public StatsDTO getUserStats(@PathVariable("username") String username) {
        userProfileService.getUserProfile(username).orElseThrow(() -> new NotFoundException("User not found"));
        StatsDTO stats = new StatsDTO();
        List<ReviewDTO> userReviews = reviewService.getReviewsByUser(username);
        stats.setRecentReviews(reviewService.getRecentReviewsByUser(userReviews));
        stats.setTopRatedReviews(reviewService.getTopRatingsByUser(userReviews));
        stats.setAverageRating(reviewService.getAverageRatingByUser(userReviews));
        stats.setRatingDistribution(reviewService.getRatingsDistributionByUser(userReviews));
        stats.setTotalReviews(userReviews.size());
        return stats;
    }
}