package com.movieshare.profile.client;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import java.util.List;
import com.movieshare.profile.model.ReviewDTO;
import com.movieshare.profile.config.ReviewServiceFeignClientConfig;

@FeignClient(name = "reviews", url = "${review-service.url}", configuration = ReviewServiceFeignClientConfig.class)
public interface ReviewServiceClient {

    @GetMapping("/{username}")
    public List<ReviewDTO> getReviewsByUser(@PathVariable("username") String username);
}