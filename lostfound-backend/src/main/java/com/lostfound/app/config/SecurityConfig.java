package com.lostfound.app.config;

import com.lostfound.app.security.JwtAuthFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.List;

/**
 * SecurityConfig defines the security rules for the entire application.
 * Key changes from Basic Auth version:
 * - httpBasic disabled (no more username/password on every request)
 * - Sessions disabled (JWT is stateless, no server-side session needed)
 * - JwtAuthFilter added to run before every request
 */
@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    // Our custom JWT filter that runs before every request
    private final JwtAuthFilter jwtAuthFilter;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .csrf(csrf -> csrf.disable()) // disabled because JWT handles security, not sessions

                // Make Spring Security stateless - no HTTP sessions
                // Every request must carry its own JWT token
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))

                .authorizeHttpRequests(auth -> auth

                        // for Swagger UI
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/v3/api-docs/**",
                                "/swagger-ui.html"
                        ).permitAll()


                        // Auth endpoints are public - anyone can register/login
                        .requestMatchers("/api/v1/auth/**").permitAll()

                        // Item reporting requires a valid JWT token
                        .requestMatchers(HttpMethod.POST, "/api/v1/items/report").authenticated()
                        .requestMatchers(HttpMethod.POST, "/api/v1/items/found").authenticated()
                        .requestMatchers(HttpMethod.PUT, "/api/v1/items/*/found").authenticated()
                        .requestMatchers(HttpMethod.GET, "/api/v1/items/mine").authenticated()

                        // Public GET - anyone can browse lost/found items
                        .requestMatchers(HttpMethod.GET, "/api/v1/items").permitAll()

                        // Everything else requires authentication
                        .anyRequest().authenticated()


                )

                // Disable Basic Auth - we use JWT now
                .httpBasic(httpBasic -> httpBasic.disable())

                // Add our JWT filter BEFORE Spring's default auth filter
                // This way JWT is checked first on every request
                .addFilterBefore(jwtAuthFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public AuthenticationManager authenticationManager(
            AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(List.of("http://localhost:3000", "http://localhost:5173"));
        configuration.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
