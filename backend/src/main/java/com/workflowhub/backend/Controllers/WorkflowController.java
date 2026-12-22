package com.workflowhub.backend.Controllers;

import com.workflowhub.backend.Services.WorkflowService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/workflows")
public class WorkflowController {

    private final WorkflowService workflowService;

    public WorkflowController(WorkflowService workflowService) {
        this.workflowService = workflowService;
    }

    @GetMapping
    public ResponseEntity<?> getMyWorkflows(Authentication auth) {
        return ResponseEntity.ok(workflowService.getWorkflowsForUser(auth.getName()));
    }

    // POST — exécute un workflow avec payload (CRM, congé...)
    @PostMapping("/{id}/execute")
    public ResponseEntity<?> execute(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> payload,
            Authentication auth) {
        try {
            boolean isAdmin = auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

            Object result = workflowService.executeWorkflow(
                    id, auth.getName(),
                    payload != null ? payload : Map.of(),
                    isAdmin
            );
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.status(403).body(Map.of("error", e.getMessage()));
        }
    }

    // ✅ GET — lecture seule, appelle getWebhook (GET) vers n8n
    @GetMapping("/{id}/stats")
    public ResponseEntity<?> getStats(
            @PathVariable Long id,
            Authentication auth) {
        try {
            boolean isAdmin = auth.getAuthorities().stream()
                    .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));

            Map<String, Object> result = workflowService.getWorkflowStats(
                    id, auth.getName(), isAdmin
            );
            return ResponseEntity.ok(result);
        } catch (RuntimeException e) {
            return ResponseEntity.status(403).body(Map.of("error", e.getMessage()));
        }
    }
}