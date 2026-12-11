package com.movieshare.profile.service;

import java.util.*;
import org.springframework.stereotype.Service;
import com.movieshare.profile.model.DataPage;
import com.movieshare.profile.model.UserProfile;
import com.movieshare.profile.service.UserProfileService;
import org.springframework.beans.factory.annotation.Autowired;
import com.movieshare.profile.exception.*;
import jakarta.transaction.Transactional;

@Service
public class FavoriteGenreService {

    @Autowired
    UserProfileService userProfileService;
    
    Set<String> TMDB_GENRES = Set.of(
        "Action",
        "Adventure",
        "Animation",
        "Comedy",
        "Crime",
        "Documentary",
        "Drama",
        "Family",
        "Fantasy",
        "History",
        "Horror",
        "Music",
        "Mystery",
        "Romance",
        "Science Fiction",
        "TV Movie",
        "Thriller",
        "War",
        "Western"
    );

    public void isValidGenre(String genre) {
        if (!TMDB_GENRES.contains(genre)) {
            throw new BadRequestException("Invalid genre: " + genre);
        }
    }

    public DataPage<String> getFavoriteGenresPage(String username, int page) {
        
        Optional<UserProfile> userProfile = userProfileService.getUserProfile(username);
        DataPage<String> favoriteGenresPage = new DataPage<>();
        List<String> result = new ArrayList<>();
        favoriteGenresPage.setPageNumber(page);
        favoriteGenresPage.setData(result);

        if (userProfile.isPresent()) {
            
            List<String> favoriteGenres = userProfile.get().getFavoriteGenres().stream().toList();
            int pageSize = 6;
            int fromIndex = page * pageSize;
            favoriteGenresPage.setTotalPages((int) Math.ceil((double) favoriteGenres.size() / pageSize));
            for(int i = fromIndex; i < Math.min(fromIndex + pageSize, favoriteGenres.size()); i++) {
                result.add(favoriteGenres.get(i));
            }
        } else {

            throw new NotFoundException("User profile not found for username: " + username);
        }

        return favoriteGenresPage;
    }

    public List<String> searchGenre(String genreName) {
        return TMDB_GENRES.stream()
            .filter(genre -> genre.toLowerCase().contains(genreName.toLowerCase()))
            .toList();
    }
}