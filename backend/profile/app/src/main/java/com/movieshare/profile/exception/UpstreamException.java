package com.movieshare.profile.exception;

import org.springframework.http.HttpStatus;

public class UpstreamException extends ApiException {
    public UpstreamException(HttpStatus status, String msg) { 
        super(status, msg); 
    }
}