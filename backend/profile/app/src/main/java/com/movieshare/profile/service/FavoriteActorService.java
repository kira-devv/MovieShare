package com.movieshare.profile.service;

import java.util.*;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.movieshare.profile.client.FavoriteActorClient;
import com.movieshare.profile.model.PersonData;
import com.movieshare.profile.model.DataPage;
import com.movieshare.profile.model.UserProfile;
import com.movieshare.profile.service.UserProfileService;
import com.movieshare.profile.exception.*;
import jakarta.transaction.Transactional;

@Service
public class FavoriteActorService {
    
    @Autowired
    FavoriteActorClient favoriteActorClient;

    @Autowired
    UserProfileService userProfileService;

    public void isValidActor(Long actorId) {
        PersonData personData = favoriteActorClient.findActorById(actorId);
        if (personData == null || personData.getKnownForDepartment() == null || !personData.getKnownForDepartment().equals("Acting")) {
            throw new BadRequestException("Invalid actor ID: " + actorId);
        }
    }

    public List<PersonData> searchActor(String actorName) {
        return favoriteActorClient.searchActor(actorName).getResults().stream()
            .filter(
                person -> person.getKnownForDepartment() != null 
                    && person.getKnownForDepartment().equals("Acting") 
                    && person.getProfilePath() != null
                )
            .toList();
    }

    public List<PersonData> getActorsData(List<Long> actorIds) {
        
        List<PersonData> result = new ArrayList<>();
        int count = 0;
        for(Long actorId : actorIds) {
            try {
                PersonData personData = favoriteActorClient.findActorById(actorId);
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

    public DataPage<PersonData> getFavoriteActorsPage(String username, int page) {
        
        Optional<UserProfile> userProfile = userProfileService.getUserProfile(username);
        DataPage<PersonData> favoriteActorsPage = new DataPage<>();
        List<PersonData> result = new ArrayList<>();
        favoriteActorsPage.setPageNumber(page);
        favoriteActorsPage.setData(result);

        if (userProfile.isPresent()) {
            
            List<Long> favoriteActorsIds = userProfile.get().getFavoriteActors().stream().toList();
            int pageSize = 6;
            int fromIndex = page * pageSize;
            favoriteActorsPage.setTotalPages((int) Math.ceil((double) favoriteActorsIds.size() / pageSize));
            for(int i = fromIndex; i < Math.min(fromIndex + pageSize, favoriteActorsIds.size()); i++) {
                Long actorId = favoriteActorsIds.get(i);
                try {
                    PersonData personData = favoriteActorClient.findActorById(actorId);
                    result.add(personData);
                } catch (Exception e) {
                    continue;
                }
            }
        } else {

            throw new NotFoundException("User profile not found for username: " + username);
        }

        return favoriteActorsPage;
    }
}
