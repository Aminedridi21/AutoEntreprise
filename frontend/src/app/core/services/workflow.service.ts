import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Workflow } from '../models/workflow.model';

@Injectable({ providedIn: 'root' })
export class WorkflowService {

  private apiUrl = 'http://localhost:8080/api';

  constructor(private http: HttpClient) {}

  // ─── User ───────────────────────────────────────────────────────────────

  getMyWorkflows() {
    return this.http.get<Workflow[]>(`${this.apiUrl}/workflows`);
  }

  /**
   * Exécute un workflow en envoyant un payload JSON au backend Spring Boot.
   * - Workflow normal  → payload = {}
   * - Workflow CRM     → payload = { nom, prenom, email, ... }
   *
   * Spring Boot reçoit le payload via @RequestBody et le transmet à n8n.
   */
  executeWorkflow(id: number, payload: any = {}) {
    return this.http.post<any>(
      `${this.apiUrl}/workflows/${id}/execute`,
      payload  // ✅ envoyé dans le body — Spring lit avec @RequestBody
    );
  }
  // Dans workflow.service.ts — ajouter cette méthode
getCrmLeads() {
  return this.http.get<any[]>(`${this.apiUrl}/crm/leads`);
}
getEmailLogs() {
  return this.http.get<any[]>(`${this.apiUrl}/crm/email-logs`);
  }

    // ─── Admin ──────────────────────────────────────────────────────────────

  getAllWorkflows() {
    return this.http.get<Workflow[]>(`${this.apiUrl}/admin/workflows`);
  }

  createWorkflow(workflow: Partial<Workflow>) {
    return this.http.post<Workflow>(`${this.apiUrl}/admin/workflows`, workflow);
  }

  updateWorkflow(id: number, workflow: Partial<Workflow>) {
    return this.http.put<Workflow>(`${this.apiUrl}/admin/workflows/${id}`, workflow);
  }

  deleteWorkflow(id: number) {
    return this.http.delete(`${this.apiUrl}/admin/workflows/${id}`);
  }

  grantAccess(workflowId: number, userId: number) {
    return this.http.post(
      `${this.apiUrl}/admin/workflows/${workflowId}/grant/${userId}`, {}
    );
  }

  revokeAccess(workflowId: number, userId: number) {
    return this.http.delete(
      `${this.apiUrl}/admin/workflows/${workflowId}/revoke/${userId}`
    );
  }
}