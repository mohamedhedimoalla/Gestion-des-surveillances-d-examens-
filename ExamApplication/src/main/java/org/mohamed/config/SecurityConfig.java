package org.mohamed.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.crypto.password.NoOpPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.HttpStatusEntryPoint;

@Configuration
@EnableWebSecurity
public class SecurityConfig {

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration authConfig) throws Exception {
        return authConfig.getAuthenticationManager();
    }

    @SuppressWarnings("deprecation")
    @Bean
    public PasswordEncoder passwordEncoder() {
        // Using plain text passwords for now (NoOp)
        return NoOpPasswordEncoder.getInstance();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> {})               // Enable CORS (configured in WebConfig)
            .csrf(csrf -> csrf.disable())   // Disable CSRF for API calls from React
            .authorizeHttpRequests(auth -> auth
                // Public endpoints (accessible without login)
                .requestMatchers("/api/dashboard").permitAll() // login
                .requestMatchers("/api/logout").permitAll()    // logout

                // Authenticated endpoints
                .requestMatchers("/api/me").authenticated()        // check session
                .requestMatchers("/api/sessions").authenticated()  // fetch sessions
                .requestMatchers("/api/reserve").authenticated()   // reserve/cancel sessions

                // Anything else
                .anyRequest().permitAll()
            )
            .exceptionHandling(exceptions -> exceptions
                .authenticationEntryPoint(new HttpStatusEntryPoint(HttpStatus.UNAUTHORIZED)) // return 401 instead of redirect
            )
            .formLogin(form -> form.disable())   // Disable default Spring login page
            .logout(logout -> logout.disable()); // Disable default Spring logout

        return http.build();
    }
}
