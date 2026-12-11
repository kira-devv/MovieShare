package com.movieshare.profile.exception;

import org.springframework.http.HttpStatus;

public class NotFoundException extends ApiException {
    public NotFoundException(String msg) { 
        super(HttpStatus.NOT_FOUND, msg); 
    }
}