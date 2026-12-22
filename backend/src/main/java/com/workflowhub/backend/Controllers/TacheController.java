
package com.workflowhub.backend.Controllers;

import com.workflowhub.backend.DTO.TacheCreateRequest;
import com.workflowhub.backend.DTO.TacheDTO;
import com.workflowhub.backend.Entities.Tache;
import com.workflowhub.backend.Entities.User;
import com.workflowhub.backend.Repositories.TacheRepository;
import com.workflowhub.backend.Repositories.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

        import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/taches")
public class TacheController {

    private final TacheRepository tacheRepository;
    private final UserRepository userRepository;

    private static final List<String> STATUTS_VALIDES = List.of("creee", "en_cours", "fini");

    public TacheController(TacheRepository tacheRepository, UserRepository userRepository) {
        this.tacheRepository = tacheRepository;
        this.userRepository = userRepository;
    }

    @GetMapping
    public ResponseEntity<List<TacheDTO>> getAll() {
        List<TacheDTO> result = tacheRepository.findAll().stream()
                .map(TacheDTO::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}")
    public ResponseEntity<TacheDTO> getById(@PathVariable Long id) {
        return tacheRepository.findById(id)
                .map(t -> ResponseEntity.ok(TacheDTO.fromEntity(t)))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<TacheDTO>> getByUser(@PathVariable Long userId) {
        List<TacheDTO> result = tacheRepository.findByUserId(userId).stream()
                .map(TacheDTO::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @GetMapping("/lead/{leadId}")
    public ResponseEntity<List<TacheDTO>> getByLead(@PathVariable Integer leadId) {
        List<TacheDTO> result = tacheRepository.findByLeadId(leadId).stream()
                .map(TacheDTO::fromEntity)
                .collect(Collectors.toList());
        return ResponseEntity.ok(result);
    }

    @PostMapping
    public ResponseEntity<?> create(@RequestBody TacheCreateRequest req) {
        if (req.getDescription() == null || req.getDescription().isBlank()) {
            return ResponseEntity.badRequest().body("La description est obligatoire.");
        }
        if (req.getUserId() == null) {
            return ResponseEntity.badRequest().body("Un utilisateur assigné est obligatoire.");
        }

        Optional<User> userOpt = userRepository.findById(req.getUserId());
        if (userOpt.isEmpty()) {
            return ResponseEntity.badRequest().body("Utilisateur introuvable.");
        }

        Tache tache = Tache.builder()
                .description(req.getDescription())
                .leadId(req.getLeadId())
                .offreReference(req.getOffreReference())
                .user(userOpt.get())
                .statut("creee")
                .build();

        Tache saved = tacheRepository.save(tache);
        return ResponseEntity.status(HttpStatus.CREATED).body(TacheDTO.fromEntity(saved));
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody TacheCreateRequest req) {
        Optional<Tache> existingOpt = tacheRepository.findById(id);
        if (existingOpt.isEmpty()) {
            return ResponseEntity.notFound().build();
        }

        Tache existing = existingOpt.get();
        if (req.getDescription() != null) existing.setDescription(req.getDescription());
        if (req.getLeadId() != null) existing.setLeadId(req.getLeadId());
        if (req.getOffreReference() != null) existing.setOffreReference(req.getOffreReference());

        if (req.getUserId() != null) {
            Optional<User> userOpt = userRepository.findById(req.getUserId());
            if (userOpt.isEmpty()) {
                return ResponseEntity.badRequest().body("Utilisateur introuvable.");
            }
            existing.setUser(userOpt.get());
        }

        Tache updated = tacheRepository.save(existing);
        return ResponseEntity.ok(TacheDTO.fromEntity(updated));
    }

    @PatchMapping("/{id}/statut")
    public ResponseEntity<?> updateStatut(@PathVariable Long id, @RequestBody StatutRequest body) {
        if (!STATUTS_VALIDES.contains(body.getStatut())) {
            return ResponseEntity.badRequest().body("Statut invalide. Valeurs autorisées : creee, en_cours, fini");
        }

        return tacheRepository.findById(id)
                .map(t -> {
                    t.setStatut(body.getStatut());
                    return ResponseEntity.ok(TacheDTO.fromEntity(tacheRepository.save(t)));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        if (!tacheRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        tacheRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    public static class StatutRequest {
        private String statut;
        public String getStatut() { return statut; }
        public void setStatut(String statut) { this.statut = statut; }
    }
}