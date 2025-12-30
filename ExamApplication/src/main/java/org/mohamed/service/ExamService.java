package org.mohamed.service;

import org.mohamed.entity.*;
import org.mohamed.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ExamService {

    @Autowired private EnseignantRepository enseignantRepo;
    @Autowired private SeanceRepository seanceRepo;
    @Autowired private SurveillanceRepository surveillanceRepo;

    public Enseignant authenticateTeacher(String email, String password) {
        Enseignant ens = enseignantRepo.findByEmailIgnoreCase(email.trim())
                .orElseThrow(() -> new RuntimeException("Email incorrect"));
        
        // Simple password check (In production, use BCrypt)
        if (ens.getPassword() == null || !ens.getPassword().trim().equals(password.trim())) {
            throw new RuntimeException("Mot de passe incorrect");
        }
        return ens;
    }

    public Enseignant getTeacherByEmail(String email) {
        return enseignantRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new RuntimeException("Teacher not found"));
    }

    // UPDATED FORMULA BASED ON CASE STUDY
    // Rule: (Charge Ens * 1.5) - Number of sessions containing their subjects
    public double calculateTotalCapacity(Enseignant ens) {
        if (ens.getChargeEnseignement() == null) return 0;
        
        double baseCharge = ens.getChargeEnseignement() * 1.5;
        
        // Calculate reduction: How many sessions contain a subject taught by this teacher?
        // Logic: Iterate all sessions, check if they contain a Matiere taught by this Enseignant
        List<Seance> allSeances = seanceRepo.findAll();
        long reduction = allSeances.stream()
                .filter(seance -> seance.getMatieres().stream()
                        .anyMatch(m -> m.getEnseignant() != null && m.getEnseignant().getIdEns().equals(ens.getIdEns())))
                .count();

        return Math.max(0, baseCharge - reduction);
    }

    public long getReservedCount(Enseignant ens) {
        return surveillanceRepo.countByEnseignant(ens);
    }

    public List<Seance> getAllSeances() {
        return seanceRepo.findAll();
    }

    @Transactional
    public void reserveSeance(String email, Integer seanceId) throws Exception {
        Enseignant ens = enseignantRepo.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new Exception("Teacher not found"));
        Seance seance = seanceRepo.findById(seanceId)
                .orElseThrow(() -> new Exception("Session not found"));

        // 1. Check Conflict (Case Study: Cannot supervise own subject)
        boolean teachesSubjectHere = seance.getMatieres().stream()
                .anyMatch(m -> m.getEnseignant() != null && m.getEnseignant().getIdEns().equals(ens.getIdEns()));
        if (teachesSubjectHere)
            throw new Exception("CONFLIT: Vous enseignez une matière dans cette séance.");

        // 2. Check Quota (Case Study Rule)
        double maxCapacity = calculateTotalCapacity(ens);
        if (getReservedCount(ens) >= maxCapacity)
            throw new Exception("QUOTA ATTEINT: Vous avez atteint votre charge maximale.");

        // 3. Check Session Saturation (Case Study Rule)
        // m = sum(paquets) * 1.5
        double teachersNeeded = seance.getMatieres().stream()
                .mapToInt(m -> m.getNbPaquet() == null ? 0 : m.getNbPaquet())
                .sum() * 1.5;
        
        if (seance.getSurveillants().size() >= teachersNeeded)
            throw new Exception("SATUREE: Cette séance est complète.");

        // 4. Check Double Booking
        Surveillance existing = surveillanceRepo.findByEnseignantAndSeanceId(ens, seanceId);
        if (existing != null) throw new Exception("Déjà réservé.");

        Surveillance s = new Surveillance();
        s.setEnseignant(ens);
        s.setSeance(seance);
        surveillanceRepo.save(s);
    }

    @Transactional
    public void cancelReservation(String email, Integer seanceId) {
        Enseignant ens = enseignantRepo.findByEmailIgnoreCase(email).orElseThrow();
        Surveillance s = surveillanceRepo.findByEnseignantAndSeanceId(ens, seanceId);
        if (s != null) surveillanceRepo.delete(s);
    }
}