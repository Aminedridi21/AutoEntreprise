import { Component, OnInit, ChangeDetectorRef, 
         ChangeDetectionStrategy, NgZone } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { UserService } from '../../../../core/services/user.service';
import { User } from '../../../../core/models/user.model';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatSnackBarModule],
  templateUrl: './users.html',
  styleUrl: './users.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class Users implements OnInit {

  users: User[] = [];
  loading = false;

  showModal = false;
  editingId: number | null = null;
  form: FormGroup;

  constructor(
    private userService: UserService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone
  ) {
    this.form = this.fb.group({
      username: ['', Validators.required],
      email:    ['', [Validators.required, Validators.email]],
      password: [''],
      role:     ['ROLE_USER', Validators.required]
    });
  }

  ngOnInit() { this.loadUsers(); }

  loadUsers() {
    this.loading = true;
    this.cdr.markForCheck();

    this.userService.getAllUsers().subscribe({
      next: (users) => {
        this.ngZone.run(() => {
          this.users = [...users];
          this.loading = false;
          this.cdr.markForCheck();
        });
      },
      error: (err) => {
        this.ngZone.run(() => {
          this.loading = false;
          this.cdr.markForCheck();
          console.error('Error loading users:', err);
        });
      }
    });
  }

  // ── Modal ──────────────────────────────────────────
  openCreate() {
    this.editingId = null;
    this.form.reset({ role: 'ROLE_USER' });
    this.form.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    this.form.get('password')?.updateValueAndValidity();
    this.showModal = true;
    this.cdr.markForCheck();
  }

  openEdit(user: User) {
    this.editingId = user.id;
    this.form.reset({
      username: user.username,
      email: user.email,
      password: '',
      role: this.isAdmin(user) ? 'ROLE_ADMIN' : 'ROLE_USER'
    });
    // Password optional when editing
    this.form.get('password')?.clearValidators();
    this.form.get('password')?.updateValueAndValidity();
    this.showModal = true;
    this.cdr.markForCheck();
  }

  closeModal() {
    this.showModal = false;
    this.cdr.markForCheck();
  }

  save() {
    if (this.form.invalid) return;

    const { username, email, password, role } = this.form.value;

    if (this.editingId) {
      const payload: any = { username, email };
      if (password) payload.password = password;

      this.userService.updateUser(this.editingId, payload).subscribe({
        next: () => {
          this.ngZone.run(() => {
            this.snackBar.open('User updated', 'OK', { duration: 2000 });
            this.closeModal();
            this.loadUsers();
          });
        },
        error: (err) => {
          this.snackBar.open(err.error?.error || 'Error updating user', 'Close', { duration: 3000 });
        }
      });
    } else {
      this.userService.createUser({ username, email, password, role }).subscribe({
        next: () => {
          this.ngZone.run(() => {
            this.snackBar.open('User created', 'OK', { duration: 2000 });
            this.closeModal();
            this.loadUsers();
          });
        },
        error: (err) => {
          this.snackBar.open(err.error?.error || 'Error creating user', 'Close', { duration: 3000 });
        }
      });
    }
  }

  // ── Row actions ────────────────────────────────────
  changeRole(user: User, role: string) {
    this.userService.updateRole(user.id, role).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.snackBar.open('Role updated', 'OK', { duration: 2000 });
          this.loadUsers();
        });
      },
      error: () => {
        this.snackBar.open('Error updating role', 'Close', { duration: 2000 });
      }
    });
  }

  toggleStatus(user: User) {
    this.userService.toggleStatus(user.id).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.snackBar.open(
            `Account ${user.enabled ? 'deactivated' : 'activated'}`,
            'OK', { duration: 2000 }
          );
          this.loadUsers();
        });
      },
      error: () => {
        this.ngZone.run(() => {
          this.snackBar.open('Error changing status', 'Close', { duration: 2000 });
          this.cdr.markForCheck();
        });
      }
    });
  }

  deleteUser(user: User) {
    if (!confirm(`Delete ${user.username}?`)) return;
    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.ngZone.run(() => {
          this.users = this.users.filter(u => u.id !== user.id);
          this.cdr.markForCheck();
          this.snackBar.open('User deleted', 'OK', { duration: 2000 });
        });
      },
      error: () => {
        this.snackBar.open('Error deleting user', 'Close', { duration: 2000 });
      }
    });
  }

  isAdmin(user: User): boolean {
    return user.roles?.some(r => r.name === 'ROLE_ADMIN') ?? false;
  }

  getRoleLabel(user: User): string {
    return this.isAdmin(user) ? '→ User' : '→ Admin';
  }

  getRoleTarget(user: User): string {
    return this.isAdmin(user) ? 'ROLE_USER' : 'ROLE_ADMIN';
  }

  getStatusLabel(user: User): string {
    return user.enabled ? 'Deactivate' : 'Activate';
  }
}