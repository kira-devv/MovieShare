package com.movieshare.profile.filter;

import java.io.IOException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.filter.OncePerRequestFilter;

import com.movieshare.profile.model.ProfileUserDetails;
import com.movieshare.profile.util.JwtUtil;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Claims;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.Cookie;

public class JwtAuthenticationFilter extends OncePerRequestFilter{
    
    private String secretKey;

    public JwtAuthenticationFilter(String secretKey) {
        this.secretKey = secretKey;
    }

    @Override
    public void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws IOException, ServletException{
        
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Cookie[] cookies = request.getCookies();
        
        if (cookies == null) {
            filterChain.doFilter(request, response);
            return;
        }
        
        String token = null;
        for(Cookie cookie : cookies) {
            if (cookie.getName().equals("auth_token")) {
                token = cookie.getValue();
                break;
            }
        }
        
        if ((auth == null || !auth.isAuthenticated()) && token != null) {
            
            try {
                Claims claims = JwtUtil.isTokenValid(token, secretKey);
                String username = claims.get("username", String.class);
                if (username == null) {
                    throw new JwtException("Username claim is missing in the token");
                }
                auth = new UsernamePasswordAuthenticationToken(new ProfileUserDetails(username), null, null);
                SecurityContextHolder.getContext().setAuthentication(auth);
            } catch (JwtException | IllegalArgumentException e) {
                SecurityContextHolder.clearContext();
            }
        }

        filterChain.doFilter(request, response);
    }
}