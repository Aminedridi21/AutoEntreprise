package com.workflowhub.backend.Controllers;

import com.workflowhub.backend.Repositories.CrmLeadRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/crm")
public class CrmLeadController {

    private final CrmLeadRepository crmLeadRepository;

    public CrmLeadController(CrmLeadRepository crmLeadRepository) {
        this.crmLeadRepository = crmLeadRepository;
    }

    // GET /api/crm/leads → tous les leads
    @GetMapping("/leads")
    public ResponseEntity<List<Map<String, Object>>> getLeads() {
        return ResponseEntity.ok(crmLeadRepository.findAll());
    }

    // GET /api/crm/leads/active → leads actifs seulement
    @GetMapping("/leads/active")
    public ResponseEntity<List<Map<String, Object>>> getActiveLeads() {
        return ResponseEntity.ok(crmLeadRepository.findActive());
    }
}
