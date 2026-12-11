package com.movieshare.profile.client;

import org.springframework.data.domain.Page;
import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestParam;

import com.movieshare.profile.config.FeignClientConfig;
import com.movieshare.profile.global.FeignErrorDecoder;
import com.movieshare.profile.model.PersonData;
import com.movieshare.profile.model.TmdbSearchResponse;

@FeignClient(name = "director-service", url = "${tmdb.url}", configuration = FeignClientConfig.class)
public interface FavoriteDirectorClient {
    
    @GetMapping("/3/person/{person_id}")
    PersonData findDirectorById(@PathVariable("person_id") Long directorId);
    
    @GetMapping("/3/search/person")
    TmdbSearchResponse<PersonData> searchDirector(@RequestParam("query") String directorName);
}