package org.mohamed.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Grade {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    
    private String libelle;
    
    // Defined in the handwritten schema and implicitly needed for logic
    private Integer chargeSurveillanceBase; 
}