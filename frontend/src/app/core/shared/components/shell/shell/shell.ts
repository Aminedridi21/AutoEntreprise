import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AuthService } from '../../../../services/auth.service';
import { Sidebar } from '../../sidebar/sidebar/sidebar';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [RouterOutlet, Sidebar],
  template: `
    <div class="shell">
      <app-sidebar [isAdmin]="authService.isAdmin()" />
      <main class="main-content">
        <router-outlet />
      </main>
    </div>
  `,
  styles: [`
    .shell { display: flex; min-height: 100vh; }
    .main-content { flex: 1; overflow-y: auto; background: #f0f2f5; }
  `]
})
export class Shell {
  constructor(public authService: AuthService) {}
}