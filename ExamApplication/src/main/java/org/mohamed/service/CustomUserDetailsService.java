package org.mohamed.service;

import org.mohamed.entity.Enseignant;
import org.mohamed.repository.EnseignantRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private EnseignantRepository enseignantRepo;

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        // Load teacher from DB
        Enseignant enseignant = enseignantRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new UsernameNotFoundException("Teacher not found: " + email));

        // Return Spring Security User object with the password from DB
        return User.withUsername(enseignant.getEmail())
                   .password(enseignant.getPassword()) 
                   .roles("TEACHER") 
                   .build();
    }
}