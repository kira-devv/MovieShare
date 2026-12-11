package com.movieshare.profile.model;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import java.util.List;

public class UserProfileRegisterDTO {
    
    @NotBlank
    @Pattern(regexp = "^[a-zA-Z0-9_]{4,20}$", message = "Username can only contain letters, numbers, and underscores.")
    private String username;

    @NotBlank
    @Pattern(regexp = "^[a-zA-Z0-9_]{4,20}$", message = "First name can only contain letters, numbers, and underscores.")
    private String firstName;

    @NotBlank
    @Pattern(regexp = "^[a-zA-Z0-9_]{4,20}$", message = "Last name can only contain letters, numbers, and underscores.")
    private String lastName;

    public UserProfileRegisterDTO() {
    }

    public String getUsername() {
        return username;
    }

    public void setUsername(String username) {
        this.username = username;
    }

    public String getFirstName() {
        return firstName;
    }

    public void setFirstName(String firstName) {
        this.firstName = firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public void setLastName(String lastName) {
        this.lastName = lastName;
    }

}
