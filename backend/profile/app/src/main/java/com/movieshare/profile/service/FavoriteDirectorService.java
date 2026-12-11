package com.movieshare.profile.service;

import java.util.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.movieshare.profile.client.FavoriteDirectorClient;
import com.movieshare.profile.model.PersonData;
import com.movieshare.profile.model.DataPage;
import com.movieshare.profile.model.UserProfile;
import com.movieshare.profile.service.UserProfileService;
import com.movieshare.profile.exception.*;
import jakarta.transaction.Transactional;

@Service
public class FavoriteDirectorService {
    
    @Autowired
    FavoriteDirectorClient favoriteDirectorClient;

    @Autowired
    UserProfileService userProfileService;

    public void isValidDirector(Long directorId) {
        PersonData personData = favoriteDirectorClient.findDirectorById(directorId);
        if (personData == null || personData.getKnownForDepartment() == null || !personData.getKnownForDepartment().equals("Directing")) {
            throw new BadRequestException("Invalid director ID: " + directorId);
        }
    }

    public List<PersonData> searchDirector(String directorName) {
        return favoriteDirectorClient.searchDirector(directorName).getResults().stream()
            .filter(
                person -> person.getKnownForDepartment() != null 
                    && person.getKnownForDepartment().equals("Directing") 
                    && person.getProfilePath() != null
                )
            .toList();
    }

    public List<PersonData> getDirectorsData(List<Long> directorIds) {
        
        List<PersonData> result = new ArrayList<>();
        int count = 0;
        for(Long directorId : directorIds) {
            try {
                PersonData personData = favoriteDirectorClient.findDirectorById(directorId);
                result.add(personData);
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

    public DataPage<PersonData> getFavoriteDirectorsPage(String username, int page) {
        
        Optional<UserProfile> userProfile = userProfileService.getUserProfile(username);
        DataPage<PersonData> favoriteDirectorsPage = new DataPage<>();
        List<PersonData> result = new ArrayList<>();
        favoriteDirectorsPage.setPageNumber(page);
        favoriteDirectorsPage.setData(result);

        if (userProfile.isPresent()) {
            
            List<Long> favoriteDirectorsIds = userProfile.get().getFavoriteDirectors().stream().toList();
            int pageSize = 6;
            int fromIndex = page * pageSize;
            favoriteDirectorsPage.setTotalPages((int) Math.ceil((double) favoriteDirectorsIds.size() / pageSize));
            for(int i = fromIndex; i < Math.min(fromIndex + pageSize, favoriteDirectorsIds.size()); i++) {
                Long movieId = favoriteDirectorsIds.get(i);
                try {
                    PersonData personData = favoriteDirectorClient.findDirectorById(movieId);
                    result.add(personData);
                } catch (Exception e) {
                    continue;
                }
            }
        } else {

            throw new NotFoundException("User profile not found for username: " + username);
        }

        return favoriteDirectorsPage;
    }
}
