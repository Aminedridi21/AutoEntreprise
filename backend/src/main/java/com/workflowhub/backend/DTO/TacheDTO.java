
package com.workflowhub.backend.DTO;

import com.workflowhub.backend.Entities.Tache;
import java.time.OffsetDateTime;

public class TacheDTO {
    private Long id;
    private String description;
    private String statut;
    private Integer leadId;
    private String offreReference;
    private Long userId;
    private String username;
    private OffsetDateTime createdAt;
    private OffsetDateTime updatedAt;

    public static TacheDTO fromEntity(Tache t) {
        TacheDTO dto = new TacheDTO();
        dto.id = t.getId();
        dto.description = t.getDescription();
        dto.statut = t.getStatut();
        dto.leadId = t.getLeadId();
        dto.offreReference = t.getOffreReference();
        dto.userId = t.getUser() != null ? t.getUser().getId() : null;
        dto.username = t.getUser() != null ? t.getUser().getUsername() : null;
        dto.createdAt = t.getCreatedAt();
        dto.updatedAt = t.getUpdatedAt();
        return dto;
    }

    // Getters & Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getStatut() { return statut; }
    public void setStatut(String statut) { this.statut = statut; }
    public Integer getLeadId() { return leadId; }
    public void setLeadId(Integer leadId) { this.leadId = leadId; }
    public String getOffreReference() { return offreReference; }
    public void setOffreReference(String offreReference) { this.offreReference = offreReference; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    public OffsetDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(OffsetDateTime createdAt) { this.createdAt = createdAt; }
    public OffsetDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(OffsetDateTime updatedAt) { this.updatedAt = updatedAt; }
}