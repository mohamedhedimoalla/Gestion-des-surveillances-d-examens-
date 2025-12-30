package org.mohamed.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Matiere {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idMat;
    
    private String nomMat;
    
    // Source [26]: Needed to calculate saturation
    private Integer nbPaquet;

    @ManyToOne
    @JoinColumn(name = "id_seance")
    private Seance seance;

    // Essential for the rule: "Do NOT teach the subject of that session"
    @ManyToOne 
    @JoinColumn(name = "id_enseignant") 
    private Enseignant enseignant; 
}