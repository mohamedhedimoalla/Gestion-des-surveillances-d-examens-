package org.mohamed.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@Entity
@Data
public class Seance {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    
    private LocalDate dateExam;
    
    @ManyToOne
    @JoinColumn(name = "horaire_id")
    private Horaire horaire;

    // IMPORTANT: EAGER loading ensures the frontend gets the subject data needed for calculations
    @OneToMany(mappedBy = "seance", fetch = FetchType.EAGER)
    @JsonIgnoreProperties("seance") // Prevent infinite recursion
    private List<Matiere> matieres;
    
    @OneToMany(mappedBy = "seance", fetch = FetchType.EAGER)
    @JsonIgnoreProperties({"seance", "enseignant"}) // Prevent recursion, keep it light
    private List<Surveillance> surveillants;
}