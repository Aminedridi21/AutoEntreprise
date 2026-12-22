
// src/app/core/services/crm-leads.service.ts
import { Injectable, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class CrmLeads {
  // ✅ Signal partagé entre tous les composants
  leads = signal<any[]>([]);
  columns = signal<string[]>([]);
  workflowName = signal<string>('');
  hasResults = signal<boolean>(false);

  setLeads(data: any[], name: string) {
    const parsed = Array.isArray(data)
      ? data.map((item: any) => item.json ?? item)
      : [];
    this.leads.set(parsed);
    this.columns.set(parsed.length ? Object.keys(parsed[0]) : []);
    this.workflowName.set(name);
    this.hasResults.set(parsed.length > 0);
  }

  clear() {
    this.leads.set([]);
    this.columns.set([]);
    this.workflowName.set('');
    this.hasResults.set(false);
  }
}