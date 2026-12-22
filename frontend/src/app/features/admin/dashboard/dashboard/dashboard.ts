import { Component, OnInit, ChangeDetectorRef, ViewChild, ElementRef } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../../core/services/user.service';
import { WorkflowService } from '../../../../core/services/workflow.service';
import { forkJoin } from 'rxjs';
import { AssignTacheModal } from '../../assign-tache-modal/assign-tache-modal';
import Chart from 'chart.js/auto';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, DatePipe, AssignTacheModal],
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.scss'
})
export class Dashboard implements OnInit {
  

  @ViewChild('leadsStatusChart') leadsStatusChartRef!: ElementRef<HTMLCanvasElement>;
  private leadsStatusChartInstance?: Chart;

  stats = { users: 0, workflows: 0, admins: 0, activeWorkflows: 0 };
  loading = true;

  crmLeads: any[] = [];
  crmLoading = false;
  crmError = '';
  showAssignModal = false;
  selectedLead: any = null;

  constructor(
    private userService: UserService,
    private workflowService: WorkflowService,
    private cdr: ChangeDetectorRef,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit() {
    this.load();
    this.loadCrmLeads();
  }

  openAssignModal(lead: any) {
    this.selectedLead = lead;
    this.showAssignModal = true;
  }

  onTacheCreated() {
    this.snackBar.open('Task created successfully!', 'OK', { duration: 3000 });
  }

  load() {
    this.loading = true;
    forkJoin({
      users: this.userService.getAllUsers(),
      workflows: this.workflowService.getAllWorkflows()
    }).subscribe({
      next: ({ users, workflows }) => {
        this.stats.users = users.length;
        this.stats.admins = users.filter(u =>
          u.roles?.some((r: any) => r.name === 'ROLE_ADMIN')).length;
        this.stats.workflows = workflows.length;
        this.stats.activeWorkflows = workflows.filter(w => w.active).length;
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
        this.crmLeads = Array.isArray(data) ? data : [];
        this.crmLoading = false;
        this.cdr.detectChanges();
        setTimeout(() => this.renderChart());
      },
      error: (err) => {
        console.error('CRM leads error:', err);
        this.crmError = 'Unable to load CRM leads.';
        this.crmLoading = false;
        this.cdr.detectChanges();
      }
    });
  }

  renderChart() {
  this.leadsStatusChartInstance?.destroy();
  if (!this.leadsStatusChartRef) return;

  const normalize = (s: string): string =>
    s
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '') // enlève les accents
      .replace(/[_-]/g, ' ')
      .trim()
      .toLowerCase();

  const statusCounts: Record<string, number> = {};
  const displayLabels: Record<string, string> = {}; // clé normalisée -> label affiché

  this.crmLeads.forEach(lead => {
    const raw = (lead.statut ?? 'Unknown').trim();
    const key = normalize(raw);
    const display = raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase();
    statusCounts[key] = (statusCounts[key] || 0) + 1;
    displayLabels[key] = display;
  });

  const colorMap: Record<string, string> = {
    'prospect': '#4c63d2',
    'qualifie': '#f59e0b',
    'non qualifie': '#f43f5e',
    'converti': '#10b981',
    'perdu': '#ef4444',
    'working': '#7c3aed',
    'unknown': '#94a3b8'
  };

  const keys = Object.keys(statusCounts);
  const labels = keys.map(k => displayLabels[k]);
  const data = keys.map(k => statusCounts[k]);
  const colors = keys.map(k => colorMap[k] || '#0d9488');

  console.log('Statuts détectés:', keys); // debug temporaire

  this.leadsStatusChartInstance = new Chart(this.leadsStatusChartRef.nativeElement, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label: 'Leads',
        data,
        backgroundColor: colors,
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

  getOffre(lead: any) {
    try {
      const raw = lead?.offres?.value ?? lead?.offres;
      const parsed = typeof raw === 'string' ? JSON.parse(raw) : raw;
      return Array.isArray(parsed) && parsed.length > 0 ? parsed[0] : undefined;
    } catch {
      return undefined;
    }
  }

  isAdmin(user: any): boolean {
    return user.roles?.some((r: any) => r.name === 'ROLE_ADMIN') ?? false;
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