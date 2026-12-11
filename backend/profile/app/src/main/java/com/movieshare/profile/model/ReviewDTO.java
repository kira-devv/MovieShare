package com.movieshare.profile.model;

import java.time.Instant;
import jakarta.validation.constraints.*;

public class ReviewDTO {
    
    private Long movieId;

    private String reviewText;

    @Min(1)
    @Max(5)
    private int rating;

    private Instant createdAt;

    public ReviewDTO() {
    }

    public ReviewDTO(Long movieId, int rating, String reviewText,  Instant createdAt) {
        this.movieId = movieId;
        this.reviewText = reviewText;
        this.rating = rating;
        this.createdAt = createdAt;
    }

    public Long getMovieId() {
        return movieId;
    }

    public void setMovieId(Long movieId) {
        this.movieId = movieId;
    }

    public String getReviewText() {
        return reviewText;
    }

    public void setReviewText(String reviewText) {
        this.reviewText = reviewText;
    }

    public int getRating() {
        return rating;
    }

    public void setRating(int rating) {
        this.rating = rating;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(Instant createdAt) {
        this.createdAt = createdAt;
    }
}