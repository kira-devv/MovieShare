package com.movieshare.profile.model;

import java.util.List;
import java.util.Map;

public class StatsDTO {
    
    private List<ReviewDTO> recentReviews;
    private List<ReviewDTO> topRatedReviews;
    private double averageRating;
    private Map<Integer, Long> ratingDistribution;
    private long totalReviews;

    public StatsDTO(List<ReviewDTO> recentReviews, List<ReviewDTO> topRatedReviews, double averageRating, Map<Integer, Long> ratingDistribution, long totalReviews) {
        this.recentReviews = recentReviews;
        this.topRatedReviews = topRatedReviews;
        this.averageRating = averageRating;
        this.ratingDistribution = ratingDistribution;
        this.totalReviews = totalReviews;
    }

    public StatsDTO() {
    }

    public List<ReviewDTO> getRecentReviews() {
        return recentReviews;
    }

    public void setRecentReviews(List<ReviewDTO> recentReviews) {
        this.recentReviews = recentReviews;
    }

    public List<ReviewDTO> getTopRatedReviews() {
        return topRatedReviews;
    }

    public void setTopRatedReviews(List<ReviewDTO> topRatedReviews) {
        this.topRatedReviews = topRatedReviews;
    }

    public double getAverageRating() {
        return averageRating;
    }

    public void setAverageRating(double averageRating) {
        this.averageRating = averageRating;
    }

    public Map<Integer, Long> getRatingDistribution() {
        return ratingDistribution;
    }

    public void setRatingDistribution(Map<Integer, Long> ratingDistribution) {
        this.ratingDistribution = ratingDistribution;
    }

    public long getTotalReviews() {
        return totalReviews;
    }

    public void setTotalReviews(long totalReviews) {
        this.totalReviews = totalReviews;
    }
}