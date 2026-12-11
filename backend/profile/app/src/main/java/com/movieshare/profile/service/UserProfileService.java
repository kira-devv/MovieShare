package com.movieshare.profile.service;

import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.movieshare.profile.model.UserProfileRegisterDTO;
import com.movieshare.profile.model.UserProfile;
import com.movieshare.profile.repositorie.*;
import java.util.HashSet;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import com.movieshare.profile.model.UserProfileSearchDTO;
import com.movieshare.profile.exception.NotFoundException;
import jakarta.transaction.Transactional;

@Service
@Transactional
public class UserProfileService {
    
    @Autowired
    private UserProfileRepository userProfileRepository;

    public UserProfile createUserProfile(UserProfileRegisterDTO newProfile) {
        UserProfile userProfile = new UserProfile();
        userProfile.setUsername(newProfile.getUsername());
        userProfile.setFirstName(newProfile.getFirstName());
        userProfile.setLastName(newProfile.getLastName());
        userProfile.setFavoriteGenres(new HashSet<>());
        userProfile.setFavoriteMovies(new HashSet<>());
        userProfile.setFavoriteActors(new HashSet<>());
        userProfile.setFavoriteDirectors(new HashSet<>());
        userProfile.setWatchedMovies(new HashSet<>());
        return userProfileRepository.save(userProfile);
    }

    public Optional<UserProfile> getUserProfile(String username) {
        return userProfileRepository.findByUsername(username);
    }

    public Page<UserProfileSearchDTO> searchUserProfiles(String searchTerm, Pageable pageable) {
        return userProfileRepository.searchUser(searchTerm, pageable);
    }

    // Managing profile pictures and background pictures
    public void updateProfilePicture(String username, String pictureUrl) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(userProfile -> {
                userProfile.setProfilePictureUrl(pictureUrl);
                userProfileRepository.save(userProfile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void updateBackgroundPicture(String username, String pictureUrl) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(userProfile -> {
                userProfile.setBackgroundPictureUrl(pictureUrl);
                userProfileRepository.save(userProfile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    // Managing favorite genres
    public void addFavoriteGenre(String username, String genre) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteGenres().add(genre);
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void removeFavoriteGenre(String username, String genre) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteGenres().remove(genre);
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void removeAllFavoriteGenres(String username) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteGenres().clear();
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    // Managing favorite movies

    public boolean isFavorite(String username, Long movieId) {
        Optional<UserProfile> user = userProfileRepository.findByUsername(username);
        
        if (user.isPresent()) {
            return user.get().getFavoriteMovies().contains(movieId);
        } else {
            throw new NotFoundException("User profile not found for username: " + username);
        }
    }

    public void addFavoriteMovie(String username, Long movieId) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteMovies().add(movieId);
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void removeFavoriteMovie(String username, Long movieId) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteMovies().remove(movieId);
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void removeAllFavoriteMovies(String username) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteMovies().clear();
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    // Managing favorite actors
    public void addFavoriteActor(String username, Long actorId) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteActors().add(actorId);
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void removeFavoriteActor(String username, Long actorId) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteActors().remove(actorId);
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void removeAllFavoriteActors(String username) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteActors().clear();
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    // Managing favorite directors
    public void addFavoriteDirector(String username, Long directorId) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteDirectors().add(directorId);
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void removeFavoriteDirector(String username, Long directorId) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteDirectors().remove(directorId);
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void removeAllFavoriteDirectors(String username) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(profile -> {
                profile.getFavoriteDirectors().clear();
                userProfileRepository.save(profile);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    // Managing user profile information

    public void updateFirstName(String username, String firstName) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(user -> {
                user.setFirstName(firstName);
                userProfileRepository.save(user);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void updateLastName(String username, String lastName) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(user -> {
                user.setLastName(lastName);
                userProfileRepository.save(user);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void updateBio(String username, String bio) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(user -> {
                user.setBio(bio);
                userProfileRepository.save(user);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    // Managing watched movies

    public boolean isWatched(String username, Long movieId) {
        Optional<UserProfile> user = userProfileRepository.findByUsername(username);
        
        if (user.isPresent()) {
            return user.get().getWatchedMovies().contains(movieId);   
        } else {
            throw new NotFoundException("User profile not found for username: " + username);
        }
    }

    public void addWatchedMovie(String username, Long movieId) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(user -> {
                user.getWatchedMovies().add(movieId);
                userProfileRepository.save(user);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void removeWatchedMovie(String username, Long movieId) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(user -> {
                user.getWatchedMovies().remove(movieId);
                userProfileRepository.save(user);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }

    public void removeAllWatchedMovies(String username) {
        userProfileRepository.findByUsername(username).ifPresentOrElse(user -> {
                user.getWatchedMovies().clear();
                userProfileRepository.save(user);
            },
            () -> {
                throw new NotFoundException("User profile not found for username: " + username);
            }
        );
    }
}
