import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Subject, takeUntil } from 'rxjs';
import { LeaveStatsService, LeaveStats } from '../../../core/services/leave-stats.service';

@Component({
  selector: 'app-leavestats',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './leavestats.html',
  styleUrls: ['./leavestats.scss']
})
export class Leavestats implements OnInit, OnDestroy {

  private destroy$ = new Subject<void>();

  readonly WORKFLOW_ID = 3;

  stats: LeaveStats | null = null;
  loading = false;
  error: string | null = null;

  // ✅ Un seul constructeur avec les deux services
  constructor(
    private leaveStatsService: LeaveStatsService,
    private cdr: ChangeDetectorRef
  ) {}

  get leaveTypeKeys(): string[] {
    return this.stats ? Object.keys(this.stats.by_leave_type) : [];
  }

  get approvalRate(): number {
    if (!this.stats || this.stats.summary.total === 0) return 0;
    return Math.round((this.stats.summary.approved / this.stats.summary.total) * 100);
  }

  getBarWidth(value: number, max: number): string {
    if (max === 0) return '0%';
    return `${Math.round((value / max) * 100)}%`;
  }

  getUsagePercent(used: number, allocated: number): number {
    if (allocated === 0) return 0;
    return Math.round((used / allocated) * 100);
  }

  getStatusClass(status: string): string {
    const map: Record<string, string> = {
      approved: 'status--approved',
      refused:  'status--refused',
      pending:  'status--pending',
      draft:    'status--draft'
    };
    return map[status] ?? '';
  }

  formatDate(iso: string): string {
    return new Date(iso).toLocaleString('fr-FR', {
      day: '2-digit', month: '2-digit', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  }

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.error = null;

    this.leaveStatsService.getStats(this.WORKFLOW_ID)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.stats = data;
          this.loading = false;
          this.cdr.detectChanges(); // ✅ force le re-render
        },
        error: (err) => {
          this.error = err?.message ?? 'Impossible de charger les statistiques.';
          this.loading = false;
          this.cdr.detectChanges();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}