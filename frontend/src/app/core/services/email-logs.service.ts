import { Injectable, signal } from '@angular/core';
import { EmailLog } from '../models/email-log.modal';

@Injectable({ providedIn: 'root' })
export class EmailLogs {
  private _logs = signal<EmailLog[]>([]);
  private _workflowName = signal<string>('');

  leads = this._logs.asReadonly(); // garde le nom si tu veux rester cohérent avec crmLeadsService, sinon renomme en logs()
  logs = this._logs.asReadonly();
  workflowName = this._workflowName.asReadonly();

  hasResults(): boolean {
    return this._logs().length > 0;
  }

  setLogs(data: EmailLog[], workflowName: string = 'Email Logs') {
    this._logs.set(data ?? []);
    this._workflowName.set(workflowName);
  }

  clear() {
    this._logs.set([]);
    this._workflowName.set('');
  }
}