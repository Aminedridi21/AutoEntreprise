package com.workflowhub.backend.Controllers;

import com.workflowhub.backend.Entities.User;
import com.workflowhub.backend.Entities.Role;
import com.workflowhub.backend.Entities.Workflow;
import com.workflowhub.backend.Services.UserService;
import com.workflowhub.backend.Services.WorkflowService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
//@PreAuthorize("hasRole('ADMIN')") // Toute la classe est réservée aux admins
public class AdminController {

    private final UserService userService;
    private final WorkflowService workflowService;

    public AdminController(UserService userService, WorkflowService workflowService) {
        this.userService = userService;
        this.workflowService = workflowService;
    }

    // GET /api/admin/users → liste tous les users
    @GetMapping("/users")
    public ResponseEntity<?> getAllUsers() {
        return ResponseEntity.ok(userService.getAllUsers());
    }

    // POST /api/admin/users → créer un utilisateur (réutilise register())
    @PostMapping("/users")
    public ResponseEntity<?> createUser(@RequestBody Map<String, Object> body) {
        try {
            String username = (String) body.get("username");
            String email = (String) body.get("email");
            String password = (String) body.get("password");
            String roleStr = (String) body.getOrDefault("role", "ROLE_USER");

            if (username == null || username.isBlank() ||
                    email == null || email.isBlank() ||
                    password == null || password.isBlank()) {
                return ResponseEntity.badRequest()
                        .body(Map.of("error", "username, email and password are required"));
            }

            User user = userService.register(username, email, password);

            Role.RoleName roleName = Role.RoleName.valueOf(roleStr);
            if (roleName != Role.RoleName.ROLE_USER) {
                user = userService.updateRole(user.getId(), roleName);
            }

            return ResponseEntity.ok(user);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Invalid role"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // PUT /api/admin/users/{id} → modifier un utilisateur
    @PutMapping("/users/{id}")
    public ResponseEntity<?> updateUser(@PathVariable Long id,
                                        @RequestBody Map<String, Object> body) {
        try {
            String username = (String) body.get("username");
            String email = (String) body.get("email");
            String password = (String) body.get("password"); // optionnel

            return ResponseEntity.ok(userService.updateUser(id, username, email, password));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
    // PUT /api/admin/users/{id}/role → changer le rôle
    @PutMapping("/users/{id}/role")
    public ResponseEntity<?> updateRole(@PathVariable Long id,
                                        @RequestBody Map<String, String> body) {
        try {
            Role.RoleName roleName = Role.RoleName.valueOf(body.get("role"));
            return ResponseEntity.ok(userService.updateRole(id, roleName));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // PUT /api/admin/users/{id}/toggle → activer/désactiver
    @PutMapping("/users/{id}/toggle")
    public ResponseEntity<?> toggleUser(@PathVariable Long id) {
        return ResponseEntity.ok(userService.toggleUserStatus(id));
    }

    // DELETE /api/admin/users/{id} → supprimer user
    @DeleteMapping("/users/{id}")
    public ResponseEntity<?> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.ok(Map.of("message", "User deleted"));
    }

    // GET /api/admin/workflows → tous les workflows
    @GetMapping("/workflows")
    public ResponseEntity<?> getAllWorkflows() {
        return ResponseEntity.ok(workflowService.getAllWorkflows());
    }

    // POST /api/admin/workflows → créer workflow
    @PostMapping("/workflows")
    public ResponseEntity<?> createWorkflow(@RequestBody Workflow workflow) {
        return ResponseEntity.ok(workflowService.createWorkflow(workflow));
    }

    // PUT /api/admin/workflows/{id} → modifier
    @PutMapping("/workflows/{id}")
    public ResponseEntity<?> updateWorkflow(@PathVariable Long id,
                                            @RequestBody Workflow workflow) {
        return ResponseEntity.ok(workflowService.updateWorkflow(id, workflow));
    }

    // DELETE /api/admin/workflows/{id} → supprimer
    @DeleteMapping("/workflows/{id}")
    public ResponseEntity<?> deleteWorkflow(@PathVariable Long id) {
        workflowService.deleteWorkflow(id);
        return ResponseEntity.ok(Map.of("message", "Workflow deleted"));
    }

    // POST /api/admin/workflows/{wId}/grant/{uId} → donner accès
    @PostMapping("/workflows/{wId}/grant/{uId}")
    public ResponseEntity<?> grantAccess(@PathVariable Long wId, @PathVariable Long uId) {
        return ResponseEntity.ok(workflowService.grantAccess(wId, uId));
    }

    // DELETE /api/admin/workflows/{wId}/revoke/{uId} → révoquer accès
    @DeleteMapping("/workflows/{wId}/revoke/{uId}")
    public ResponseEntity<?> revokeAccess(@PathVariable Long wId, @PathVariable Long uId) {
        return ResponseEntity.ok(workflowService.revokeAccess(wId, uId));
    }
}
