package org.mohamed.entity;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data
public class Surveillance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // Source [11]: Linking teacher to session
    @ManyToOne
    @JoinColumn(name = "enseignant_id")
    private Enseignant enseignant;

    @ManyToOne
    @JoinColumn(name = "seance_id")
    private Seance seance;
}