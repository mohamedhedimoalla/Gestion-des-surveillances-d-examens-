package org.mohamed.entity;

import jakarta.persistence.*;
import lombok.Data;
import java.util.List;

@Entity
@Data
public class Enseignant {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer idEns;

    private String nom;
    private String prenom;
    private String tel;
    
    @Column(unique = true)
    private String email;
    
    // Password field is now actively used for simple verification
    private String password; 

    // Source [20]: "lui est affecté une charge d'enseignement"
    private Integer chargeEnseignement; 

    @ManyToOne
    @JoinColumn(name = "grade_id")
    private Grade grade;

    // List of surveillances assigned to this teacher
    @OneToMany(mappedBy = "enseignant", fetch = FetchType.EAGER)
    private List<Surveillance> surveillances;
}