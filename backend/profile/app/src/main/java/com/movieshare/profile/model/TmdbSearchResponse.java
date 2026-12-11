package com.movieshare.profile.model;

import java.util.List;

public class TmdbSearchResponse<T> {

    private List<T> results;

    public TmdbSearchResponse() {
    }

    public List<T> getResults() {
        return results;
    }

    public void setResults(List<T> results) {
        this.results = results;
    }
}