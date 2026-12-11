package com.movieshare.profile.global;

import feign.codec.ErrorDecoder;
import org.springframework.http.HttpStatus;
import com.movieshare.profile.exception.*;

// custom error decoder for handling error responses from the external API
public class FeignErrorDecoder implements ErrorDecoder{
    
    public Exception decode(String methodKey, feign.Response response) {
        switch (response.status()) {
            case 400:
                return new BadRequestException("Invalid request to movie database");
            case 404:
                return new NotFoundException("Movie or person not found");
            case 429:
                return new UpstreamException(HttpStatus.SERVICE_UNAVAILABLE, "Movie database is busy, try again later");
            default:
                return new UpstreamException(HttpStatus.BAD_GATEWAY, "Movie database unavailable");
        }
    }
}
