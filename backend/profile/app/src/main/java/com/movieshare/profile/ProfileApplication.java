package com.movieshare.profile;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.openfeign.EnableFeignClients;

@SpringBootApplication
@EnableFeignClients(basePackages = "com.movieshare.profile.client")
public class ProfileApplication {
	
	public static void main(String[] args) {
		
		SpringApplication.run(ProfileApplication.class, args);
	}
}
