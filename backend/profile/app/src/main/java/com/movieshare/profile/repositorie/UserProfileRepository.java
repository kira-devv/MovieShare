package com.movieshare.profile.repositorie;

import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import com.movieshare.profile.model.UserProfile;
import com.movieshare.profile.model.UserProfileSearchDTO;

public interface UserProfileRepository extends JpaRepository<UserProfile, Long> {
    
    Optional<UserProfile> findByUsername(String username);
    
    @Query("SELECT new com.movieshare.profile.model.UserProfileSearchDTO(u.username, u.firstName, u.lastName, u.bio, u.profilePictureUrl) FROM UserProfile u WHERE LOWER(u.username) LIKE LOWER(CONCAT(:searchTerm, '%')) ESCAPE '/' OR LOWER(u.firstName) LIKE LOWER(CONCAT(:searchTerm, '%')) ESCAPE '/' OR LOWER(u.lastName) LIKE LOWER(CONCAT(:searchTerm, '%')) ESCAPE '/'")
    Page<UserProfileSearchDTO> searchUser(@Param("searchTerm") String searchTerm, Pageable pageable);
}