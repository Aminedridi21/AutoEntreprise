
import { Component, Input } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { CommonModule } from '@angular/common';
import { AuthService } from '../../../../services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss'
})
export class Sidebar {
  @Input() isAdmin = false;

  adminMenu = [
    { label: 'Dashboard',     path: '/admin/dashboard', icon: 'grid' },
    { label: 'Users',  path: '/admin/users',     icon: 'users' },
    { label: 'Workflows',     path: '/admin/workflows', icon: 'zap' },
    { label: 'Permissions',   path: '/admin/permissions', icon: 'shield' },
  ];

  userMenu = [
    { label: 'Dashboard',     path: '/user-dashboard', icon: 'grid' },
    { label: 'Workflow Management', path: '/user-workflows',       icon: 'zap' },
    {label:'Leave Statistics', path:'/congé',icon:'pie-chart'},
    { label: 'Client Feedback',    path: '/email-logs',      icon: 'user' },
    { label: 'Product',    path: '/products',      icon: 'shopping-cart' },
    { label: 'Tasks',    path: '/tasks',      icon: 'check-circle' },
    { label: 'Profile',        path: '/profile',         icon: 'user' },
   
  
  ];

  get menu() { return this.isAdmin ? this.adminMenu : this.userMenu; }

  constructor(public authService: AuthService) {}
}