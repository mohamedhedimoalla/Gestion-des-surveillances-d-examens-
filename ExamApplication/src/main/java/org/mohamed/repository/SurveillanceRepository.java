package org.mohamed.repository;

import org.mohamed.entity.Surveillance;
import org.mohamed.entity.Enseignant;
import org.springframework.data.jpa.repository.JpaRepository;

public interface SurveillanceRepository extends JpaRepository<Surveillance, Integer> {
    long countByEnseignant(Enseignant enseignant);
    Surveillance findByEnseignantAndSeanceId(Enseignant enseignant, Integer seanceId);
}