
import { Component, OnInit, ChangeDetectorRef, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkflowService } from '../../../../app/core/services/workflow.service';
import { EmailLog } from '../../../../app/core/models/email-log.modal';
import { EmailLogs } from '../../../../app/core/services/email-logs.service';
@Component({
  selector: 'app-email-logs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './email-logs.html',
  styleUrl: './email-logs.scss'
})
export class EmailLogsComponent implements OnInit {

  loading = false;
  error = '';
  expandedRow: number | null = null;

  constructor(
    public emailLogsService: EmailLogs,
    private workflowService: WorkflowService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {}

  ngOnInit() {
    this.load();
  }

  load() {
    this.loading = true;
    this.error = '';
    this.cdr.detectChanges();

    this.workflowService.getEmailLogs().subscribe({
      next: (data: EmailLog[]) => {
        this.ngZone.run(() => {
          this.emailLogsService.setLogs(data, 'Email Logs');
          this.loading = false;
          this.cdr.detectChanges();
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.error = 'Impossible de charger les logs d\'emails.';
          this.loading = false;
          this.cdr.detectChanges();
        });
      }
    });
  }

  toggleRow(id: number) {
    this.expandedRow = this.expandedRow === id ? null : id;
  }

  getInitials(nom: string): string {
    if (!nom) return '?';
    const parts = nom.trim().split(' ');
    const first = parts[0]?.[0] ?? '';
    const last = parts.length > 1 ? parts[parts.length - 1][0] : '';
    return (first + last).toUpperCase();
  }

  getAvatarClass(index: number): string {
    const colors = ['av-green', 'av-orange', 'av-red', 'av-blue', 'av-purple', 'av-pink', 'av-teal'];
    return colors[index % colors.length];
  }

  getStatusClass(status: string): string {
    const s = status?.toLowerCase() ?? '';
    if (s.includes('sent') || s.includes('envoy'))   return 'badge-sent';
    if (s.includes('open') || s.includes('ouvert'))  return 'badge-open';
    if (s.includes('fail') || s.includes('echec'))   return 'badge-failed';
    if (s.includes('pending') || s.includes('attente')) return 'badge-pending';
    return 'badge-default';
  }

  truncate(text: string, length: number = 60): string {
    if (!text) return '—';
    return text.length > length ? text.slice(0, length) + '…' : text;
  }
}