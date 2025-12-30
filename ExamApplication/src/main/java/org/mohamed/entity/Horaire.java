package org.mohamed.entity;

import jakarta.persistence.*;
import lombok.Data;
import lombok.Getter;
@Getter
@Entity
@Data
public class Horaire {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;
    
    // Source [32]: e.g., "08:30", "11:30"
    private String hDebut;
    private String hFin;
}