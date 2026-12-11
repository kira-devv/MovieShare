package com.movieshare.profile.model;

import java.util.List;

public class DataPage<T> {

    private int pageNumber;
    private int totalPages;
    private List<T> data;

    public DataPage() {
    }

    public DataPage(int pageNumber, int totalPages, List<T> data) {
        this.pageNumber = pageNumber;
        this.totalPages = totalPages;
        this.data = data;
    }

    public int getPageNumber() {
        return pageNumber;
    }

    public void setPageNumber(int pageNumber) {
        this.pageNumber = pageNumber;
    }

    public int getTotalPages() {
        return totalPages;
    }

    public void setTotalPages(int totalPages) {
        this.totalPages = totalPages;
    }

    public List<T> getData() {
        return data;
    }

    public void setData(List<T> data) {
        this.data = data;
    }

}