package com.movieshare.profile.model;

public class PersonData {
    
    private Long id;
    private String name;
    private String profile_path;
    private String known_for_department;

    public PersonData() {
    }

    public PersonData(Long id, String name, String profile_path, String known_for_department) {
        this.id = id;
        this.name = name;
        this.profile_path = profile_path;
        this.known_for_department = known_for_department;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getProfilePath() {
        return profile_path;
    }

    public void setProfilePath(String profile_path) {
        this.profile_path = profile_path;
    }

    public String getKnownForDepartment() {
        return known_for_department;
    }

    public void setKnownForDepartment(String department) {
        this.known_for_department = department;
    }

}
