package com.movieshare.profile.exception;

import org.springframework.http.HttpStatus;

public class BadRequestException extends ApiException {
    public BadRequestException(String msg) { 
        super(HttpStatus.BAD_REQUEST, msg); 
    }
}