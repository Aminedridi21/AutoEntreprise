import { Component, OnInit, ChangeDetectorRef, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WorkflowService } from '../../../../core/services/workflow.service';
import { UserService } from '../../../../core/services/user.service';
import { Workflow } from '../../../../core/models/workflow.model';
import { User } from '../../../../core/models/user.model';
import { forkJoin } from 'rxjs';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-permissions',
  standalone: true,
  imports: [CommonModule, MatSnackBarModule],
  templateUrl: './permissions.html',
  styleUrl: './permissions.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Permissions implements OnInit {

  workflows: Workflow[] = [];
  users: User[] = [];
  selectedWorkflow: Workflow | null = null;
  loading = false;

  constructor(
    private workflowService: WorkflowService,
    private userService: UserService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;

    forkJoin({
      workflows: this.workflowService.getAllWorkflows(),
      users: this.userService.getAllUsers()
    }).subscribe({
      next: ({ workflows, users }) => {
        this.workflows = [...workflows];
        this.users = [...users.filter(u =>
          !u.roles?.some((r: any) => r.name === 'ROLE_ADMIN'))];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  selectWorkflow(wf: Workflow) {
    this.selectedWorkflow = { ...wf };
    this.cdr.markForCheck();
  }

  hasAccess(user: User): boolean {
    return this.selectedWorkflow?.authorizedUsers
      ?.some((u: any) => u.id === user.id) ?? false;
  }

  getAuthorizedCount(wf: Workflow): number {
    return wf.authorizedUsers?.length ?? 0;
  }

  toggleAccess(user: User) {
    if (!this.selectedWorkflow) return;

    const wfId = this.selectedWorkflow.id;
    const uId = user.id;
    const hadAccess = this.hasAccess(user);

    const obs = hadAccess
      ? this.workflowService.revokeAccess(wfId, uId)
      : this.workflowService.grantAccess(wfId, uId);

    obs.subscribe({
      next: (updated: any) => {
        this.selectedWorkflow = { ...updated };

        this.workflows = this.workflows.map(w =>
          w.id === updated.id ? { ...updated } : w
        );

        this.snackBar.open(
          hadAccess ? 'Access revoked' : 'Access granted',
          'OK', { duration: 2000 }
        );
        this.cdr.markForCheck();
      },
      error: () => {
        this.snackBar.open('Error', 'Close', { duration: 2000 });
        this.cdr.markForCheck();
      }
    });
  }
}