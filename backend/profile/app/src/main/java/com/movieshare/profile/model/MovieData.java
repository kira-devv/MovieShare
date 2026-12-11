package com.movieshare.profile.model;

public class MovieData {

    private Long id;
    private String title;
    private String poster_path;

    public MovieData() {
    }

    public MovieData(Long id, String title, String poster_path) {
        this.id = id;
        this.title = title;
        this.poster_path = poster_path;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getTitle() {
        return title;
    }

    public void setTitle(String title) {
        this.title = title;
    }

    public String getBackdropPath() {
        return poster_path;
    }

    public void setBackdropPath(String poster_path) {
        this.poster_path = poster_path;
    }

}