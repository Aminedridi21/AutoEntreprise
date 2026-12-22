import { Component, OnInit, ChangeDetectorRef,
         ChangeDetectionStrategy, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkflowService } from '../../../../core/services/workflow.service';
import { AuthService } from '../../../../core/services/auth.service';
import { Workflow } from '../../../../core/models/workflow.model';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ThesysReportComponent } from '../../../../features/thesys-report/thesys-report';
import { FormsModule } from '@angular/forms';

// Payload exact attendu par n8n webhook /request-leave
interface LeavePayload {
  employee_id: number | null;
  start_date: string;
  end_date: string;
  days: number;
   holiday_status_id: number; 
}

interface CrmFormData {
  nom: string;
  prenom: string;
  email: string;
  telephone: string;
  entreprise: string;
  localisation: string;
  description: string;
}

@Component({
  selector: 'app-user-workflows',
  standalone: true,
  imports: [CommonModule, MatSnackBarModule, ThesysReportComponent, FormsModule],
  templateUrl: './user-workflow.html',
  styleUrl: './user-workflow.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class UserWorkflow implements OnInit {

  workflows: Workflow[] = [];
  loading = false;
  executing: number | null = null;

  // CRM
  showCrmForm = false;
  selectedWorkflow: Workflow | null = null;
  crmSubmitting = false;
  crmSubmitted = false;
  crmFormData: CrmFormData = this.emptyCrm();

  // CONGE
  showLeaveForm = false;
  leaveSubmitting = false;
  leaveSubmitted = false;
  showLeavePreview = false;
  leaveFormData: LeavePayload = this.emptyLeave();
  today = new Date().toISOString().split('T')[0];

  // Rapport
  reportData: any = null;
  reportLoading = false;
  reportError: string | null = null;
  executedWorkflowName = '';

  // Filtres
  searchTerm = '';
  filterType: 'ALL' | 'N8N' | 'ODOO' | 'BOTH' = 'ALL';

  constructor(
    public authService: AuthService,
    private workflowService: WorkflowService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.cdr.markForCheck();
    this.workflowService.getMyWorkflows().subscribe({
      next: (wf) => this.ngZone.run(() => {
        this.workflows = [...wf];
        this.loading = false;
        this.cdr.markForCheck();
      }),
      error: () => this.ngZone.run(() => {
        this.loading = false;
        this.cdr.markForCheck();
        this.snackBar.open('Erreur chargement workflows', 'Fermer', { duration: 3000 });
      })
    });
  }

  execute(wf: Workflow) {
    if (!wf.active) return;
    const desc = wf.description?.toLowerCase() ?? '';
    const name = wf.name?.toLowerCase() ?? '';

    // Workflow congé
    if (desc.includes('congé') || desc.includes('leave') ||
        name.includes('congé') || name.includes('leave')) {
      this.selectedWorkflow = wf;
      this.showLeaveForm = true;
      this.leaveSubmitted = false;
      this.showLeavePreview = false;
      this.leaveFormData = this.emptyLeave();
      this.cdr.markForCheck();
      return;
    }

    // Workflow CRM
    if (desc.includes('crm') || name.includes('crm')) {
      this.selectedWorkflow = wf;
      this.showCrmForm = true;
      this.crmSubmitted = false;
      this.crmFormData = this.emptyCrm();
      this.cdr.markForCheck();
      return;
    }

    // Workflow normal
    this.executing = wf.id;
    this.reportData = null;
    this.reportError = null;
    this.reportLoading = true;
    this.executedWorkflowName = wf.name;
    this.cdr.markForCheck();

    this.workflowService.executeWorkflow(wf.id, {}).subscribe({
      next: (res: any) => this.ngZone.run(() => {
        this.executing = null;
        this.reportLoading = false;
        this.reportData = res;
        this.cdr.markForCheck();
        this.snackBar.open(`"${wf.name}" exécuté avec succès !`, 'OK', { duration: 3000 });
      }),
      error: (err: any) => this.ngZone.run(() => {
        this.executing = null;
        this.reportLoading = false;
        this.reportError = err.error?.error || "Erreur d'exécution";
        this.cdr.markForCheck();
        this.snackBar.open(this.reportError ?? 'Erreur', 'Fermer', { duration: 4000 });
      })
    });
  }

  // ── CONGE ──────────────────────────────────────────────────

  recalcDays() {
    if (!this.leaveFormData.start_date || !this.leaveFormData.end_date) {
      this.leaveFormData.days = 0;
      this.cdr.markForCheck();
      return;
    }
    const start = new Date(this.leaveFormData.start_date);
    const end   = new Date(this.leaveFormData.end_date);
    if (end < start) { this.leaveFormData.days = 0; this.cdr.markForCheck(); return; }
    let count = 0;
    const cur = new Date(start);
    while (cur <= end) {
      const d = cur.getDay();
      if (d !== 0 && d !== 6) count++;
      cur.setDate(cur.getDate() + 1);
    }
    this.leaveFormData.days = count;
    this.cdr.markForCheck();
  }

  toggleLeavePreview() { this.showLeavePreview = !this.showLeavePreview; this.cdr.markForCheck(); }

  closeLeaveForm() {
    this.showLeaveForm = false;
    this.selectedWorkflow = null;
    this.leaveSubmitted = false;
    this.showLeavePreview = false;
    this.leaveFormData = this.emptyLeave();
    this.cdr.markForCheck();
  }

  onLeaveBackdropClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('crm-overlay')) this.closeLeaveForm();
  }

 submitLeave() {
  this.leaveSubmitted = true;
  if (!this.leaveFormData.employee_id || !this.leaveFormData.start_date ||
      !this.leaveFormData.end_date || this.leaveFormData.days <= 0 ||
      !this.selectedWorkflow) return;

  this.leaveSubmitting = true;
  this.cdr.markForCheck();

  // ✅ Correction timezone : ajouter T08:00:00 pour éviter le décalage UTC
  const payload = {
    employee_id: this.leaveFormData.employee_id,
    holiday_status_id: Number(this.leaveFormData.holiday_status_id), // ✅ forcer number
    request_date_from: this.leaveFormData.start_date,  // "2026-06-05"
    request_date_to:   this.leaveFormData.end_date,    // "2026-06-07"
    date_from: `${this.leaveFormData.start_date}T07:00:00.000Z`, // ✅ UTC+1 Tunisie
    date_to:   `${this.leaveFormData.end_date}T16:00:00.000Z`,
    name: 'Demande via App Web'
  };

  this.workflowService.executeWorkflow(this.selectedWorkflow.id, payload).subscribe({
    next: () => this.ngZone.run(() => {
      this.leaveSubmitting = false;
      this.snackBar.open(
        'Demande envoyée — le manager recevra un email de validation',
        'OK', { duration: 5000 }
      );
      this.closeLeaveForm();
      this.cdr.markForCheck();
    }),
    error: (err: any) => this.ngZone.run(() => {
      this.leaveSubmitting = false;
      this.cdr.markForCheck();
      this.snackBar.open(err.error?.error || "Erreur envoi", 'Fermer', { duration: 4000 });
    })
  });
}

  // ── CRM ────────────────────────────────────────────────────

  closeCrmForm() {
    this.showCrmForm = false;
    this.selectedWorkflow = null;
    this.crmSubmitted = false;
    this.crmFormData = this.emptyCrm();
    this.cdr.markForCheck();
  }

  onBackdropClick(event: MouseEvent) {
    if ((event.target as HTMLElement).classList.contains('crm-overlay')) this.closeCrmForm();
  }

  submitCrm() {
    this.crmSubmitted = true;
    if (!this.crmFormData.nom || !this.crmFormData.prenom ||
        !this.crmFormData.email || !this.selectedWorkflow) return;
    this.crmSubmitting = true;
    this.cdr.markForCheck();
    const payload = { ...this.crmFormData, source_lead: 'web',
                      submittedAt: new Date().toISOString(), formMode: 'lead' };
    this.workflowService.executeWorkflow(this.selectedWorkflow.id, payload).subscribe({
      next: () => this.ngZone.run(() => {
        this.crmSubmitting = false;
        this.snackBar.open('Lead envoyé !', 'OK', { duration: 3000 });
        this.closeCrmForm();
        this.cdr.markForCheck();
      }),
      error: () => this.ngZone.run(() => {
        this.crmSubmitting = false;
        this.cdr.markForCheck();
        this.snackBar.open('Erreur envoi webhook', 'Fermer', { duration: 3000 });
      })
    });
  }

  // ── RAPPORT ────────────────────────────────────────────────

  closeReport() {
    this.reportData = null; this.reportError = null;
    this.reportLoading = false; this.executedWorkflowName = '';
    this.cdr.markForCheck();
  }

  // ── FILTRES ────────────────────────────────────────────────

  setFilter(type: 'ALL' | 'N8N' | 'ODOO' | 'BOTH') { this.filterType = type; this.cdr.markForCheck(); }
  onSearch(event: Event) { this.searchTerm = (event.target as HTMLInputElement).value; this.cdr.markForCheck(); }

  get filteredWorkflows(): Workflow[] {
    return this.workflows.filter(wf => {
      const matchType = this.filterType === 'ALL' || wf.type === this.filterType;
      const matchSearch = wf.name.toLowerCase().includes(this.searchTerm.toLowerCase()) ||
                          wf.description?.toLowerCase().includes(this.searchTerm.toLowerCase());
      return matchType && matchSearch;
    });
  }

  getTypeClass(wf: Workflow): string { return wf.type?.toLowerCase() ?? 'n8n'; }
  getExecuteLabel(wf: Workflow): string { return this.executing === wf.id ? 'Exécution...' : 'Exécuter'; }
  isExecuting(wf: Workflow): boolean { return this.executing === wf.id; }
  getActiveWorkflows(): number { return this.workflows.filter(w => w.active).length; }

  private emptyLeave(): LeavePayload {
    return { employee_id: null, start_date: '', end_date: '', days: 0 ,holiday_status_id: 1 };
  }
  private emptyCrm(): CrmFormData {
    return { nom: '', prenom: '', email: '', telephone: '',
             entreprise: '', localisation: '', description: '' };
  }
}