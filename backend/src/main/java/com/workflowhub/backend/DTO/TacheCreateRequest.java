
package com.workflowhub.backend.DTO;

public class TacheCreateRequest {
    private String description;
    private Integer leadId;
    private String offreReference;
    private Long userId;

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public Integer getLeadId() { return leadId; }
    public void setLeadId(Integer leadId) { this.leadId = leadId; }
    public String getOffreReference() { return offreReference; }
    public void setOffreReference(String offreReference) { this.offreReference = offreReference; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
}