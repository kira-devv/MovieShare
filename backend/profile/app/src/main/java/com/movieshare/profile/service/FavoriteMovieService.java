package com.movieshare.profile.service;

import java.util.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.movieshare.profile.client.FavoriteMovieClient;
import com.movieshare.profile.model.MovieData;
import com.movieshare.profile.model.DataPage;
import com.movieshare.profile.model.UserProfile;
import com.movieshare.profile.service.UserProfileService;
import com.movieshare.profile.exception.NotFoundException;
import jakarta.transaction.Transactional;

@Service
public class FavoriteMovieService {
    
    @Autowired
    FavoriteMovieClient favoriteMovieClient;

    @Autowired
    UserProfileService userProfileService;

    public void isValidMovie(Long movieId) {
        favoriteMovieClient.findMovieById(movieId);
    }

    public List<MovieData> searchMovie(String movieName) {
        return favoriteMovieClient.searchMovie(movieName).getResults();
    }

    public List<MovieData> getMoviesData(List<Long> movieIds) {
        
        List<MovieData> result = new ArrayList<>();
        int count = 0;
        for(Long movieId : movieIds) {
            try {
                MovieData movieData = favoriteMovieClient.findMovieById(movieId);
                result.add(movieData);
                count++;
                if (count >= 4) {
                    break;
                }
            } catch (Exception e) {
                continue;
            }
        }

        return result;
    }

    public List<MovieData> getAllMoviesData(List<Long> movieIds) {
        
        List<MovieData> result = new ArrayList<>();
        for(Long movieId : movieIds) {
            try {
                MovieData movieData = favoriteMovieClient.findMovieById(movieId);
                result.add(movieData);
            } catch (Exception e) {
                continue;
            }
        }

        return result;
    }

    public DataPage<MovieData> getFavoriteMoviesPage(String username, int page) {
        
        Optional<UserProfile> userProfile = userProfileService.getUserProfile(username);
        DataPage<MovieData> favoriteMoviesPage = new DataPage<>();
        List<MovieData> result = new ArrayList<>();
        favoriteMoviesPage.setPageNumber(page);
        favoriteMoviesPage.setData(result);

        if (userProfile.isPresent()) {
            
            List<Long> favoriteMoviesIds = userProfile.get().getFavoriteMovies().stream().toList();
            int pageSize = 6;
            int fromIndex = page * pageSize;
            favoriteMoviesPage.setTotalPages((int) Math.ceil((double) favoriteMoviesIds.size() / pageSize));
            for(int i = fromIndex; i < Math.min(fromIndex + pageSize, favoriteMoviesIds.size()); i++) {
                Long movieId = favoriteMoviesIds.get(i);
                try {
                    MovieData movieData = favoriteMovieClient.findMovieById(movieId);
                    result.add(movieData);
                } catch (Exception e) {
                    continue;
                }
            }
        } else {

            throw new NotFoundException("User profile not found for username: " + username);
        }

        return favoriteMoviesPage;
    }
}
