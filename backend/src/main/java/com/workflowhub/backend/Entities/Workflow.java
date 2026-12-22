package com.workflowhub.backend.Entities;

import jakarta.persistence.*;
import lombok.*;

import java.util.HashSet;
import java.util.Set;


@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "workflows")
public class Workflow {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private String name;

    private String description;

    // URL du webhook n8n à appeler
    private String n8nWebhookUrl;

    // Endpoint Odoo si applicable
    private String odooEndpoint;

    // Type d'intégration : N8N ou ODOO
    @Enumerated(EnumType.STRING)
    private WorkflowType type;

    private boolean active = true;

    // Utilisateurs autorisés à exécuter ce workflow
    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "workflow_permissions",
            joinColumns = @JoinColumn(name = "workflow_id"),
            inverseJoinColumns = @JoinColumn(name = "user_id")
    )
    private Set<User> authorizedUsers = new HashSet<>();

    public enum WorkflowType {
        N8N, ODOO, BOTH
    }


}
