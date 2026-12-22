import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TacheService } from '../../../core/services/tache.service';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-assign-tache-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './assign-tache-modal.html',
  styleUrl: './assign-tache-modal.scss'
})
export class AssignTacheModal implements OnInit {
  @Input() leadId!: number;
  @Input() leadNom!: string;
  @Input() offreChoisie?: { nom: string; reference: string; description?: string; prix?: number };
  @Output() close = new EventEmitter<void>();
  @Output() created = new EventEmitter<void>();

  description = '';
  selectedUserId: number | null = null;
  users: any[] = [];
  submitting = false;
  error = '';

  constructor(
    private tacheService: TacheService,
    private userService: UserService
  ) {}

  ngOnInit() {
    // Prefer the offer's own description, otherwise fall back to a generic one
    this.description = this.offreChoisie?.description
      ? this.offreChoisie.description
      : this.offreChoisie
        ? `Follow-up for ${this.leadNom} — selected offer: ${this.offreChoisie.nom}`
        : `Follow-up for ${this.leadNom}`;

    this.userService.getAllUsers().subscribe({
      next: (data) => this.users = data,
      error: () => this.error = 'Unable to load the user list.'
    });
  }

  submit() {
    if (!this.description.trim() || !this.selectedUserId) {
      this.error = 'Description and assigned user are required.';
      return;
    }

    this.submitting = true;
    this.tacheService.create({
      description: this.description,
      leadId: this.leadId,
      offreReference: this.offreChoisie?.reference,
      userId: this.selectedUserId
    }).subscribe({
      next: () => {
        this.submitting = false;
        this.created.emit();
        this.close.emit();
      },
      error: () => {
        this.submitting = false;
        this.error = 'Error creating the task.';
      }
    });
  }

  cancel() {
    this.close.emit();
  }
}