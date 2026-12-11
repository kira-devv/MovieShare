package com.movieshare.profile.interceptor;

import feign.RequestInterceptor;
import feign.RequestTemplate;

// custom request interceptor for adding authorization header to feign requests
// excutes before the feign client sends the request to the external API
// the RequestInterceptor is a functional interface that defines a single method apply(RequestTemplate template)
public class FeignRequestInterceptor implements RequestInterceptor{
    
    private final String token;

    public FeignRequestInterceptor(String token) {
        this.token = token;
    }

    @Override
    public void apply(RequestTemplate template) {
        template.header("Authorization", "Bearer " + getToken());
    }

    public String getToken() {
        return token;
    }
}