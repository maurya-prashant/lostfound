package com.lostfound.app.security;

import io.jsonwebtoken.*;
import io.jsonwebtoken.security.Keys;
import org.springframework.stereotype.Component;

import java.security.Key;
import java.util.Date;

/**
 * JwtUtil is responsible for everything JWT related:
 * - Generating a token when user logs in
 * - Extracting the email from a token
 * - Validating if a token is valid and not expired
 */
@Component
public class JwtUtil {

    // Secret key used to sign tokens - in production move this to application.properties
    // Must be at least 256 bits (32 characters) for HS256 algorithm
    private static final String SECRET = "lostfound-super-secret-key-123456789-abcdef";

    // Token expiry: 24 hours in milliseconds
    private static final long EXPIRY_MS = 1000 * 60 * 60 * 24;

    // Build a signing key from the secret string
    private Key getSigningKey() {
        return Keys.hmacShaKeyFor(SECRET.getBytes());
    }

    /**
     * Generates a JWT token for the given email.
     * Called in AuthService after successful login.
     * The email is stored as the "subject" inside the token.
     *
     * @param email - the logged in user's email
     * @return signed JWT token string
     */
    public String generateToken(String email) {
        return Jwts.builder()
                .setSubject(email)                          // store email inside token
                .setIssuedAt(new Date())                    // when token was created
                .setExpiration(new Date(System.currentTimeMillis() + EXPIRY_MS)) // expiry
                .signWith(getSigningKey(), SignatureAlgorithm.HS256) // sign with secret
                .compact();
    }

    /**
     * Extracts the email (subject) from a JWT token.
     * Called in JwtAuthFilter to identify which user is making the request.
     *
     * @param token - the JWT token string
     * @return email stored inside the token
     */
    public String extractEmail(String token) {
        try {
            return Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token)
                    .getBody()
                    .getSubject(); // get the email we stored
        } catch (JwtException | IllegalArgumentException e) {
            return null;
        }
    }

    /**
     * Validates the token - checks signature is valid and token is not expired.
     * Called in JwtAuthFilter before trusting the token.
     *
     * @param token - the JWT token string
     * @return true if valid, false if expired or tampered
     */
    public boolean isTokenValid(String token) {
        try {
            Jwts.parserBuilder()
                    .setSigningKey(getSigningKey())
                    .build()
                    .parseClaimsJws(token); // throws exception if invalid/expired
            return true;
        } catch (JwtException | IllegalArgumentException e) {
            return false; // token is invalid or expired
        }
    }
}
