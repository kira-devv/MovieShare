package com.movieshare.profile.config;

import org.springframework.context.annotation.Bean;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import com.movieshare.profile.global.FeignErrorDecoder;
import com.movieshare.profile.interceptor.FeignRequestInterceptor;
import feign.RequestInterceptor;
import feign.codec.ErrorDecoder;
import org.springframework.http.HttpStatus;
import com.movieshare.profile.exception.*;


public class ReviewServiceFeignClientConfig {

    @Bean
    public RequestInterceptor requestInterceptor() {
        return template -> {

            ServletRequestAttributes requestAttributes = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
            if (requestAttributes != null) {
                HttpServletRequest request = requestAttributes.getRequest();
                Cookie[] cookies = request.getCookies();
                if (cookies != null) {
                    for(Cookie cookie : cookies) {
                        if ("auth_token".equals(cookie.getName())) {
                            String token = cookie.getValue();
                            template.header("Cookie", "auth_token=" + token);
                        }
                    }
                }
            }
        };
    }

    @Bean
    public ErrorDecoder errorDecoder() {
        return (methodKey, response) -> {
            switch (response.status()) {
                case 400:
                    return new BadRequestException("Invalid request to reviews service");
                case 401:
                    return new ApiException(HttpStatus.UNAUTHORIZED, "Unauthorized access to reviews service");
                case 404:
                    return new NotFoundException("Reviews not found");
                default:
                    return new UpstreamException(HttpStatus.BAD_GATEWAY, "Reviews service unavailable");
            }
        };
    }
}
