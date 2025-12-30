package org.mohamed.controller;

import jakarta.servlet.http.HttpSession;
import org.mohamed.entity.Enseignant;
import org.mohamed.entity.Seance;
import org.mohamed.service.ExamService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
public class ExamController {

    @Autowired
    private ExamService service;

    @Autowired
    private AuthenticationManager authenticationManager;

    // Helper: Build teacher response for frontend
    private Map<String, Object> buildTeacherResponse(Enseignant ens) {
        Map<String, Object> response = new HashMap<>();
        // FIX 1: Add the ID explicitly so the frontend knows who the user is
        response.put("id", ens.getIdEns()); 
        response.put("teacherName", ens.getNom() + " " + ens.getPrenom());
        response.put("email", ens.getEmail());
        response.put("maxCapacity", service.calculateTotalCapacity(ens));
        response.put("reservedCount", service.getReservedCount(ens));

        // List of session IDs this teacher has reserved
        List<Integer> reservedIds = ens.getSurveillances().stream()
                .map(s -> s.getSeance().getId())
                .collect(Collectors.toList());
        response.put("reservedSessionIds", reservedIds);

        return response;
    }

    // Login endpoint
    @PostMapping("/dashboard")
    public ResponseEntity<?> login(@RequestBody Map<String, String> credentials, HttpSession session) {
        try {
            String email = credentials.get("email");
            String password = credentials.get("password");

            Authentication auth = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(email, password)
            );

            SecurityContextHolder.getContext().setAuthentication(auth);
            session.setAttribute("SPRING_SECURITY_CONTEXT", SecurityContextHolder.getContext());

            Enseignant ens = service.getTeacherByEmail(email);
            return ResponseEntity.ok(buildTeacherResponse(ens));

        } catch (Exception e) {
            return ResponseEntity.status(401)
                    .body(Collections.singletonMap("error", "Bad Credentials"));
        }
    }

    // Get current logged-in teacher
    @GetMapping("/me")
    public ResponseEntity<?> getCurrentUser(Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.status(401).body(Collections.singletonMap("error", "Not logged in"));
        }
        Enseignant ens = service.getTeacherByEmail(authentication.getName());
        return ResponseEntity.ok(buildTeacherResponse(ens));
    }

    // Fetch all sessions
    @GetMapping("/sessions")
    public ResponseEntity<?> getSessions() {
        List<Seance> seances = service.getAllSeances();

        // Transform sessions for frontend
        List<Map<String, Object>> result = seances.stream().map(s -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", s.getId());
            map.put("dateExam", s.getDateExam());
            
            if (s.getHoraire() != null) {
                Map<String, String> horaireMap = new HashMap<>();
                horaireMap.put("hDebut", s.getHoraire().getHDebut());
                horaireMap.put("hFin", s.getHoraire().getHFin());
                map.put("horaire", horaireMap);
            }

            // Subjects in this session
            List<Map<String, Object>> matieresList = s.getMatieres().stream().map(m -> {
                Map<String, Object> mMap = new HashMap<>();
                mMap.put("idMat", m.getIdMat());
                mMap.put("nomMat", m.getNomMat());
                mMap.put("nbPaquet", m.getNbPaquet());
                // FIX 2: Ensure we send the ID as 'enseignantId'
                mMap.put("enseignantId", m.getEnseignant() != null ? m.getEnseignant().getIdEns() : null);
                return mMap;
            }).collect(Collectors.toList());
            map.put("matieres", matieresList);

            // Count of teachers assigned to this session
            map.put("reservedCount", s.getSurveillants() != null ? s.getSurveillants().size() : 0);

            return map;
        }).collect(Collectors.toList());

        return ResponseEntity.ok(result);
    }

    // Reserve a session
    @PostMapping("/reserve")
    public ResponseEntity<?> reserve(@RequestParam Integer seanceId, Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(401).build();
        try {
            service.reserveSeance(authentication.getName(), seanceId);
            return ResponseEntity.ok(Collections.singletonMap("message", "Success"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    // Cancel a reservation
    @DeleteMapping("/reserve")
    public ResponseEntity<?> cancel(@RequestParam Integer seanceId, Authentication authentication) {
        if (authentication == null) return ResponseEntity.status(401).build();
        try {
            service.cancelReservation(authentication.getName(), seanceId);
            return ResponseEntity.ok(Collections.singletonMap("message", "Cancelled"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Collections.singletonMap("error", e.getMessage()));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<?> logout(HttpSession session) {
        session.invalidate();
        SecurityContextHolder.clearContext();
        return ResponseEntity.ok(Collections.singletonMap("message", "Logged out"));
    }
}