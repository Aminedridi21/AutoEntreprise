import { ChangeDetectorRef, Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { WorkflowService } from '../../../../core/services/workflow.service';
import { Workflow } from '../../../../core/models/workflow.model';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-workflows',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatSnackBarModule],
  templateUrl: './workflows.html',
  styleUrl: './workflows.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Workflows implements OnInit {

  workflows: Workflow[] = [];
  loading = false;
  showModal = false;
  editingId: number | null = null;
  form: FormGroup;

  constructor(
    private workflowService: WorkflowService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {
    this.form = this.fb.group({
      name:           ['', Validators.required],
      description:    [''],
      n8nWebhookUrl:  [''],
      odooEndpoint:   [''],
      type:           ['N8N', Validators.required],
      active:         [true]
    });
  }

  ngOnInit() { this.load(); }

  load() {
    this.loading = true;
    this.workflowService.getAllWorkflows().subscribe({
      next: (wf) => {
        this.workflows = [...wf];
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: () => {
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  openCreate() {
    this.editingId = null;
    this.form.reset({ type: 'N8N', active: true });
    this.showModal = true;
    this.cdr.markForCheck();
  }

  openEdit(wf: Workflow) {
    this.editingId = wf.id;
    this.form.patchValue(wf);
    this.showModal = true;
    this.cdr.markForCheck();
  }

  closeModal() {
    this.showModal = false;
    this.cdr.markForCheck();
  }

  save() {
    if (this.form.invalid) return;

    const obs = this.editingId
      ? this.workflowService.updateWorkflow(this.editingId, this.form.value)
      : this.workflowService.createWorkflow(this.form.value);

    obs.subscribe({
      next: () => {
        this.snackBar.open(
          this.editingId ? 'Workflow updated' : 'Workflow created',
          'OK', { duration: 2000 }
        );
        this.closeModal();
        this.load();
      },
      error: () => this.snackBar.open('Error', 'Close', { duration: 2000 })
    });
  }

  delete(wf: Workflow) {
    if (!confirm(`Delete "${wf.name}"?`)) return;
    this.workflowService.deleteWorkflow(wf.id).subscribe({
      next: () => {
        this.snackBar.open('Deleted', 'OK', { duration: 2000 });
        this.load();
      }
    });
  }
}