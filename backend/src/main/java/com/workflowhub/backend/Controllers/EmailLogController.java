
package com.workflowhub.backend.Controllers;

import com.workflowhub.backend.Repositories.EmailLogRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

        import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/crm")
public class EmailLogController {

    private final EmailLogRepository emailLogRepository;

    public EmailLogController(EmailLogRepository emailLogRepository) {
        this.emailLogRepository = emailLogRepository;
    }

    // GET /api/crm/email-logs → tous les logs
    @GetMapping("/email-logs")
    public ResponseEntity<List<Map<String, Object>>> getEmailLogs() {
        return ResponseEntity.ok(emailLogRepository.findAll());
    }

    // GET /api/crm/email-logs/status/{status} → filtrés par statut
    @GetMapping("/email-logs/status/{status}")
    public ResponseEntity<List<Map<String, Object>>> getEmailLogsByStatus(@PathVariable String status) {
        return ResponseEntity.ok(emailLogRepository.findByStatus(status));
    }

    // GET /api/crm/email-logs/{id} → un log précis
    @GetMapping("/email-logs/{id}")
    public ResponseEntity<Map<String, Object>> getEmailLogById(@PathVariable Long id) {
        Map<String, Object> log = emailLogRepository.findById(id);
        if (log == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(log);
    }
}