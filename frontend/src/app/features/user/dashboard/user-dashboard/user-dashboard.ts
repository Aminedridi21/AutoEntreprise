import { Component, OnInit, ChangeDetectorRef, NgZone, effect, ViewChild, ElementRef } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { WorkflowService } from '../../../../core/services/workflow.service';
import { AuthService } from '../../../../core/services/auth.service';
import { ProduitService } from '../../../../core/services/produit.service';
import { TacheService } from '../../../../core/services/tache.service';
import { Workflow } from '../../../../core/models/workflow.model';
import { Produit } from '../../../../core/models/produit.model';
import { Tache } from '../../../../core/models/tache.model';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { ThesysReportComponent } from '../../../thesys-report/thesys-report';
import { CrmLeads } from '../../../../core/services/crm-leads';
import Chart from 'chart.js/auto';
import {  ChatbotWidget } from '../../../../features/user/chatbot-widget/chatbot-widget';

@Component({
  selector: 'app-user-dashboard',
  standalone: true,
  imports: [CommonModule, DecimalPipe, MatSnackBarModule, ThesysReportComponent,ChatbotWidget],
  templateUrl: './user-dashboard.html',
  styleUrl: './user-dashboard.scss'
})
export class UserDashboard implements OnInit {

  @ViewChild('productsChart') productsChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('tasksChart') tasksChartRef!: ElementRef<HTMLCanvasElement>;
  @ViewChild('crmChart') crmChartRef!: ElementRef<HTMLCanvasElement>;

  private productsChartInstance?: Chart;
  private tasksChartInstance?: Chart;
  private crmChartInstance?: Chart;

  workflows: Workflow[] = [];
  loading = false;
  executing: number | null = null;
  reportData: any = null;
  reportLoading = false;
  reportError: string | null = null;
  executedWorkflowName = '';

  produits: Produit[] = [];
  produitsLoading = false;

  taches: Tache[] = [];
  tachesLoading = false;

  // ── CRM ────────────────────────────────────────────
  crmLoading = false;
  crmError = '';

  constructor(
    public authService: AuthService,
    public crmLeadsService: CrmLeads,
    private workflowService: WorkflowService,
    private produitService: ProduitService,
    private tacheService: TacheService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    effect(() => {
      const leads = this.crmLeadsService.leads();
      if (leads.length > 0) {
        this.cdr.detectChanges();
        setTimeout(() => this.renderCrmChart());
      }
    });
  }

  ngOnInit() {
    this.load();
    this.loadCrmLeads();
    this.loadProduits();
    this.loadTaches();
  }

  load() {
    this.loading = true;
    this.cdr.detectChanges();
    this.workflowService.getMyWorkflows().subscribe({
      next: (wf) => {
        this.workflows = [...wf];
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  loadCrmLeads() {
    this.crmLoading = true;
    this.crmError = '';
    this.cdr.detectChanges();

    this.workflowService.getCrmLeads().subscribe({
      next: (data: any[]) => {
        this.ngZone.run(() => {
          this.crmLeadsService.setLeads(data, 'CRM Leads');
          this.crmLoading = false;
          this.cdr.detectChanges();
          setTimeout(() => this.renderCrmChart());
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.crmError = 'Unable to load CRM leads.';
          this.crmLoading = false;
          this.cdr.detectChanges();
        });
      }
    });
  }

  loadProduits() {
    this.produitsLoading = true;
    this.cdr.detectChanges();
    this.produitService.getAll().subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          this.produits = data;
          this.produitsLoading = false;
          this.cdr.detectChanges();
          setTimeout(() => this.renderProductsChart());
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.produitsLoading = false;
          this.cdr.detectChanges();
        });
      }
    });
  }

  loadTaches() {
    this.tachesLoading = true;
    this.cdr.detectChanges();
    this.tacheService.getAll().subscribe({
      next: (data) => {
        this.ngZone.run(() => {
          this.taches = data;
          this.tachesLoading = false;
          this.cdr.detectChanges();
          setTimeout(() => this.renderTasksChart());
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.tachesLoading = false;
          this.cdr.detectChanges();
        });
      }
    });
  }

  // ── Charts ─────────────────────────────────────────
  renderProductsChart() {
    this.productsChartInstance?.destroy();
    if (!this.productsChartRef) return;

    const products = this.produits.filter(p => p.type === 'produit').length;
    const services = this.produits.filter(p => p.type === 'service').length;

    this.productsChartInstance = new Chart(this.productsChartRef.nativeElement, {
      type: 'doughnut',
      data: {
        labels: ['Product', 'Service'],
        datasets: [{
          data: [products, services],
          backgroundColor: ['#3b82f6', '#8b5cf6'],
          borderWidth: 0
        }]
      },
      options: {
        plugins: { legend: { position: 'bottom' } },
        maintainAspectRatio: false
      }
    });
  }

  renderTasksChart() {
    this.tasksChartInstance?.destroy();
    if (!this.tasksChartRef) return;

    const statusMap: Record<string, string> = {
      creee: 'Created',
      en_cours: 'In Progress',
      fini: 'Done'
    };
    const colorMap: Record<string, string> = {
      creee: '#f59e0b',
      en_cours: '#3b82f6',
      fini: '#10b981'
    };

    const counts: Record<string, number> = { creee: 0, en_cours: 0, fini: 0 };
    this.taches.forEach(t => {
      const s = t.statut ?? 'creee';
      counts[s] = (counts[s] || 0) + 1;
    });

    const keys = Object.keys(counts);
    this.tasksChartInstance = new Chart(this.tasksChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: keys.map(k => statusMap[k]),
        datasets: [{
          label: 'Tasks',
          data: keys.map(k => counts[k]),
          backgroundColor: keys.map(k => colorMap[k]),
          borderRadius: 6
        }]
      },
      options: {
        plugins: { legend: { display: false } },
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
      }
    });
  }

  renderCrmChart() {
    this.crmChartInstance?.destroy();
    if (!this.crmChartRef) return;

    const normalize = (s: string): string =>
      s.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .replace(/[_-]/g, ' ').trim().toLowerCase();

    const colorMap: Record<string, string> = {
      'prospect': '#3b82f6',
      'qualifie': '#f59e0b',
      'non qualifie': '#f43f5e',
      'converti': '#10b981',
      'perdu': '#ef4444',
      'working': '#8b5cf6',
      'unknown': '#9ca3af'
    };

    const counts: Record<string, number> = {};
    const display: Record<string, string> = {};

    this.crmLeadsService.leads().forEach((lead: any) => {
      const raw = (lead.statut ?? 'Unknown').trim();
      const key = normalize(raw);
      counts[key] = (counts[key] || 0) + 1;
      display[key] = raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
    });

    const keys = Object.keys(counts);
    this.crmChartInstance = new Chart(this.crmChartRef.nativeElement, {
      type: 'bar',
      data: {
        labels: keys.map(k => display[k]),
        datasets: [{
          label: 'Leads',
          data: keys.map(k => counts[k]),
          backgroundColor: keys.map(k => colorMap[k] || '#0d9488'),
          borderRadius: 6
        }]
      },
      options: {
        plugins: { legend: { display: false } },
        maintainAspectRatio: false,
        scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
      }
    });
  }

  execute(wf: Workflow) {
    if (!wf.active) return;
    this.executing = wf.id;
    this.reportData = null;
    this.reportError = null;
    this.reportLoading = true;
    this.executedWorkflowName = wf.name;
    this.cdr.detectChanges();

    this.workflowService.executeWorkflow(wf.id, {}).subscribe({
      next: (res: any) => {
        this.ngZone.run(() => {
          this.executing = null;
          this.reportLoading = false;
          this.reportData = res;
          this.cdr.detectChanges();
          this.snackBar.open(`"${wf.name}" executed!`, 'OK', { duration: 3000 });
        });
      },
      error: (err: any) => {
        this.ngZone.run(() => {
          this.executing = null;
          this.reportLoading = false;
          this.reportError = err.error?.error || 'Execution error';
          this.cdr.detectChanges();
          this.snackBar.open(this.reportError ?? 'Error', 'Close', { duration: 4000 });
        });
      }
    });
  }

  refreshAfterSubmit() {
    this.loadCrmLeads();
  }

  closeCrmResults() {
    this.crmLeadsService.clear();
    this.cdr.detectChanges();
  }

  getInitials(lead: any): string {
    const p = lead.prenom?.[0] ?? '';
    const n = lead.nom?.[0] ?? '';
    return (p + n).toUpperCase() || '?';
  }

  getAvatarClass(index: number): string {
    const colors = ['av-green','av-orange','av-red','av-blue','av-purple','av-pink','av-teal'];
    return colors[index % colors.length];
  }

  getStatusClass(statut: string): string {
    const s = statut?.toLowerCase() ?? '';
    if (s.includes('prospect'))  return 'badge-prospect';
    if (s.includes('qualif'))    return 'badge-qualifie';
    if (s.includes('converti'))  return 'badge-converti';
    if (s.includes('perdu'))     return 'badge-perdu';
    if (s.includes('working'))   return 'badge-working';
    return 'badge-prospect';
  }

  getTagClass(tag: string): string {
    const t = tag?.toLowerCase() ?? '';
    if (t.includes('important'))  return 'tag-important';
    if (t.includes('follow'))     return 'tag-follow-up';
    if (t.includes('renew'))      return 'tag-renew';
    if (t.includes('onboard'))    return 'tag-onboarding';
    return 'tag-default';
  }

  getSourceClass(source: string): string {
    const s = source?.toLowerCase() ?? '';
    if (s.includes('web'))       return 'source-web';
    if (s.includes('facebook'))  return 'source-facebook';
    if (s.includes('linkedin'))  return 'source-linkedin';
    return 'source-default';
  }

  getScoreClass(score: number): string {
    if (!score) return '';
    if (score >= 70) return 'fill-high';
    if (score >= 40) return 'fill-medium';
    return 'fill-low';
  }
}