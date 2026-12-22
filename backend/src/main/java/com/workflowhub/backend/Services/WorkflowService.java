package com.workflowhub.backend.Services;

import com.workflowhub.backend.Entities.*;
import com.workflowhub.backend.Repositories.*;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class WorkflowService {

    private final WorkflowRepository workflowRepository;
    private final UserRepository userRepository;
    private final N8nService n8nService;

    public WorkflowService(WorkflowRepository workflowRepo,
                           UserRepository userRepo,
                           N8nService n8nService) {
        this.workflowRepository = workflowRepo;
        this.userRepository = userRepo;
        this.n8nService = n8nService;
    }

    public List<Workflow> getAllWorkflows() {
        return workflowRepository.findByActiveTrue();
    }

    public List<Workflow> getWorkflowsForUser(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return workflowRepository.findByAuthorizedUser(user);
    }

    public Workflow createWorkflow(Workflow workflow) {
        return workflowRepository.save(workflow);
    }

    public Workflow updateWorkflow(Long id, Workflow updated) {
        Workflow existing = workflowRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Workflow not found"));
        existing.setName(updated.getName());
        existing.setDescription(updated.getDescription());
        existing.setN8nWebhookUrl(updated.getN8nWebhookUrl());
        existing.setOdooEndpoint(updated.getOdooEndpoint());
        existing.setType(updated.getType());
        existing.setActive(updated.isActive());
        return workflowRepository.save(existing);
    }

    public void deleteWorkflow(Long id) {
        workflowRepository.deleteById(id);
    }

    public Workflow grantAccess(Long workflowId, Long userId) {
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow not found"));
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        workflow.getAuthorizedUsers().add(user);
        return workflowRepository.save(workflow);
    }

    public Workflow revokeAccess(Long workflowId, Long userId) {
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow not found"));
        workflow.getAuthorizedUsers().removeIf(u -> u.getId().equals(userId));
        return workflowRepository.save(workflow);
    }

    // ✅ POST — CRM, congé, workflows avec payload
    public Object executeWorkflow(Long workflowId, String username,
                                  Map<String, Object> payload, boolean isAdmin) {
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow not found"));

        boolean authorized = isAdmin || workflow.getAuthorizedUsers()
                .stream()
                .anyMatch(u -> u.getUsername().equals(username)
                        || u.getEmail().equals(username));

        if (!authorized)
            throw new RuntimeException("Access denied");

        return n8nService.triggerWebhook(workflow.getN8nWebhookUrl(), payload);
    }

    // ✅ GET — webhooks en lecture seule (leave-stats)
    public Map<String, Object> getWorkflowStats(Long workflowId, String username,
                                                boolean isAdmin) {
        Workflow workflow = workflowRepository.findById(workflowId)
                .orElseThrow(() -> new RuntimeException("Workflow not found"));

        boolean authorized = isAdmin || workflow.getAuthorizedUsers()
                .stream()
                .anyMatch(u -> u.getUsername().equals(username)
                        || u.getEmail().equals(username));

        if (!authorized)
            throw new RuntimeException("Access denied");

        // ✅ Appelle getWebhook (GET) au lieu de triggerWebhook (POST)
        return n8nService.getWebhook(workflow.getN8nWebhookUrl());
    }
}