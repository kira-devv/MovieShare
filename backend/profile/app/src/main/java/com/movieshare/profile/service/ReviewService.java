package com.movieshare.profile.service;

import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Autowired;
import com.movieshare.profile.client.ReviewServiceClient;
import com.movieshare.profile.model.ReviewDTO;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import java.time.LocalDateTime;

@Service
public class ReviewService {
    
    @Autowired
    ReviewServiceClient reviewServiceClient;

    public List<ReviewDTO> getReviewsByUser(String username) {
        return reviewServiceClient.getReviewsByUser(username); 
    }

    public List<ReviewDTO> getRecentReviewsByUser(List<ReviewDTO> reviews) {
        return reviews.stream()
                .sorted((r1, r2) -> r2.getCreatedAt().compareTo(r1.getCreatedAt()))
                .limit(10)
                .toList();
    }

    public double getAverageRatingByUser(List<ReviewDTO> reviews) {
        Double averageRating = reviews.stream()
                                .mapToDouble(review -> review.getRating())
                                .average()
                                .orElse(0.0);
        return averageRating;
    }

    public List<ReviewDTO> getTopRatingsByUser(List<ReviewDTO> reviews) {
        return reviews.stream()
                .sorted((r1, r2) -> Double.compare(r2.getRating(), r1.getRating()))
                .limit(5)
                .toList();
    }

    public Map<Integer, Long> getRatingsDistributionByUser(List<ReviewDTO> reviews) {
        return reviews.stream()
                .collect(
                    Collectors.groupingBy(review -> review.getRating(), Collectors.counting())
                );
    }
}