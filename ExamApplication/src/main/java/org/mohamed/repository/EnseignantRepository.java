package org.mohamed.repository;

import org.mohamed.entity.Enseignant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;


public interface EnseignantRepository extends JpaRepository<Enseignant, Integer> {
    Optional<Enseignant> findByEmailIgnoreCase(String email);

}
