package com.workflowhub.backend.Entities;
import lombok.*;
import jakarta.persistence.*;
import java.time.LocalDateTime;

// Entité pour logger les exécutions de workflows (audit trail)
@Entity
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "permissions_log")
public class Permission {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne
    @JoinColumn(name = "workflow_id")
    private Workflow workflow;

    private boolean canExecute = false;
    private boolean canView = false;

    private LocalDateTime grantedAt = LocalDateTime.now();




}
