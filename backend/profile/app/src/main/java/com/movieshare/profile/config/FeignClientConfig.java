package com.movieshare.profile.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.beans.factory.annotation.Value;

import com.movieshare.profile.global.FeignErrorDecoder;
import com.movieshare.profile.interceptor.FeignRequestInterceptor;

import feign.RequestInterceptor;
import feign.codec.ErrorDecoder;

public class FeignClientConfig {
    
    @Value("${tmdb.auth.token}")
    private String token;

    @Bean
    public ErrorDecoder errorDecoder() {
        return new FeignErrorDecoder();
    }

    @Bean
    public RequestInterceptor requestInterceptor() {
        return new FeignRequestInterceptor(token);
    }
}