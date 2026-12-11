package com.movieshare.profile.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.*;

import java.time.LocalDateTime;
import java.util.*;

import org.hibernate.annotations.CreationTimestamp;

@Entity
@Table(name = "user_profiles")
public class UserProfile {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    @NotBlank
    private String username;

    private String firstName;

    private String lastName;
    
    private String bio;

    private String profilePictureUrl;

    private String backgroundPictureUrl;

    @CreationTimestamp
    @Column(nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "favorite_genres",
        joinColumns = @JoinColumn(name = "user_profile_id")
    )
    private Set<String> favoriteGenres;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "favorite_actors",
        joinColumns = @JoinColumn(name = "user_profile_id")
    )
    private Set<Long> favoriteActors;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "favorite_directors",
        joinColumns = @JoinColumn(name = "user_profile_id")
    )
    private Set<Long> favoriteDirectors;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "favorite_movies",
        joinColumns = @JoinColumn(name = "user_profile_id")
    )
    private Set<Long> favoriteMovies;

    @ElementCollection(fetch = FetchType.EAGER)
    @CollectionTable(
        name = "watched_movies",
        joinColumns = @JoinColumn(name = "user_profile_id")
    )
    private Set<Long> watchedMovies;

    public UserProfile() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

    public String getBio() {
        return bio;
    }

    public void setBio(String bio) {
        this.bio = bio;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }

    public String getProfilePictureUrl() {
        return profilePictureUrl;
    }

    public void setProfilePictureUrl(String profilePictureUrl) {
        this.profilePictureUrl = profilePictureUrl;
    }

    public String getBackgroundPictureUrl() {
        return backgroundPictureUrl;
    }

    public void setBackgroundPictureUrl(String backgroundPictureUrl) {
        this.backgroundPictureUrl = backgroundPictureUrl;
    }

    public Set<String> getFavoriteGenres() {
        return favoriteGenres;
    }

    public void setFavoriteGenres(Set<String> favoriteGenres) {
        this.favoriteGenres = favoriteGenres;
    }

    public Set<Long> getFavoriteActors() {
        return favoriteActors;
    }

    public void setFavoriteActors(Set<Long> favoriteActors) {
        this.favoriteActors = favoriteActors;
    }

    public Set<Long> getFavoriteDirectors() {
        return favoriteDirectors;
    }

    public void setFavoriteDirectors(Set<Long> favoriteDirectors) {
        this.favoriteDirectors = favoriteDirectors;
    }

    public Set<Long> getFavoriteMovies() {
        return favoriteMovies;
    }

    public void setFavoriteMovies(Set<Long> favoriteMovies) {
        this.favoriteMovies = favoriteMovies;
    }

    public Set<Long> getWatchedMovies() {
        return watchedMovies;
    }

    public void setWatchedMovies(Set<Long> watchedMovies) {
        this.watchedMovies = watchedMovies;
    } 

}
