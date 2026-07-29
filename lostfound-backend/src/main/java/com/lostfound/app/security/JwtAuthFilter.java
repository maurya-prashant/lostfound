package com.lostfound.app.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * JwtAuthFilter intercepts EVERY incoming HTTP request exactly once.
 * It checks if the request has a valid JWT token in the Authorization header.
 * If valid, it sets the user as authenticated in Spring Security's context
 * so that @AuthenticationPrincipal and SecurityContextHolder work correctly.
 *
 * Flow: Request → JwtAuthFilter → (if valid) → Controller
 */
@Component
@RequiredArgsConstructor
public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final UserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain)
            throws ServletException, IOException {

        // Step 1: Read the Authorization header from the request
        // It should look like: "Bearer eyJhbGciOiJIUzI1NiJ9..."
        String authHeader = request.getHeader("Authorization");

        // Step 2: If no token or wrong format, skip filter and continue
        // The request will fail later if the route requires authentication
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        // Step 3: Extract just the token part (remove "Bearer " prefix)
        String token = authHeader.substring(7);

        try {
            // Step 4: Extract email from inside the token
            String email = jwtUtil.extractEmail(token);

            // Step 5: If email found and no auth is set yet in this request's context
            if (email != null && SecurityContextHolder.getContext().getAuthentication() == null) {

                // Step 6: Load the full user details from DB using the email
                UserDetails userDetails = userDetailsService.loadUserByUsername(email);

                // Step 7: Validate the token (checks signature + expiry)
                if (jwtUtil.isTokenValid(token)) {

                    // Step 8: Create an authentication object with user's roles/authorities
                    UsernamePasswordAuthenticationToken authToken =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails,
                                    null,                          // no credentials needed (already validated)
                                    userDetails.getAuthorities()   // roles
                            );

                    // Step 9: Attach request details (IP, session) to the auth object
                    authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                    // Step 10: Set the authenticated user in Spring Security's context
                    // After this line, Spring Security treats this request as authenticated
                    SecurityContextHolder.getContext().setAuthentication(authToken);
                }
            }
        } catch (UsernameNotFoundException ex) {
            SecurityContextHolder.clearContext();
        }

        // Step 11: Continue to the next filter/controller
        filterChain.doFilter(request, response);
    }
}
