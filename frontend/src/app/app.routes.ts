import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { adminGuard } from './core/guards/admin.guard';
import { Shell } from './core/shared/components/shell/shell/shell';
export const routes: Routes = [
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  {
    path: 'login',
    loadComponent: () => import('./features/auth/login/login/login')
      .then(m => m.LoginComponent)
  },
  {
    path: 'signup',
    loadComponent: () => import('./features/auth/signup/signup/signup')
      .then(m => m.Signup)
  },
  {
    path: '',
    component: Shell,
    canActivate: [authGuard],
    children: [
  // Routes USER
  {
    path: 'user-dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./features/user/dashboard/user-dashboard/user-dashboard')
      .then(m => m.UserDashboard)
  },
  {
    path: 'user-workflows',
    canActivate: [authGuard],
    loadComponent: () => import('./features/user/user-workflows/user-workflow/user-workflow')
      .then(m => m.UserWorkflow)
  },
  {path: 'congé',
    canActivate: [authGuard],
    loadComponent: () => import('./features/user/leavestats/leavestats')
      .then(m => m.Leavestats)},
      {path: 'email-logs',
    canActivate: [authGuard],
    loadComponent: () => import('./features/user/email-logs/email-logs')
      .then(m => m.EmailLogsComponent)},
      {path: 'products',
    canActivate: [authGuard],
    loadComponent: () => import('./features/user/product/product')
      .then(m => m.product)},
    {path: 'tasks',
    canActivate: [authGuard],
    loadComponent: () => import('./features/user/my-tasks/my-tasks')
      .then(m => m.MyTasks)},
    {path: 'chatbot',
    canActivate: [authGuard],
    loadComponent: () => import('./features/user/chatbot-widget/chatbot-widget')
      .then(m => m.ChatbotWidget)},
  {
        path: 'profile',
        loadComponent: () =>
          import('./features/user/profile/profile/profile')
            .then(m => m.Profile)
      },

  // Routes ADMIN
  {
    path: 'admin',
    canActivate: [adminGuard],
    children: [
      {
        path: 'dashboard',
        loadComponent: () => import('./features/admin/dashboard/dashboard/dashboard')
          .then(m => m.Dashboard)
      },
      {
        path: 'users',
       loadComponent: () => import('./features/admin/users/users/users')
        .then(m => m.Users)
     },
      {
        path: 'workflows',
       loadComponent: () => import('./features/admin/workflows/workflows/workflows')
       .then(m => m.Workflows)
     },
     {
        path: 'assign-tache-modal',
       loadComponent: () => import('./features/admin/assign-tache-modal/assign-tache-modal')
       .then(m => m.AssignTacheModal)
     },
    {
            path: 'permissions',
            loadComponent: () =>
              import('./features/admin/permissions/permissions/permissions')
                .then(m => m.Permissions)
    }
    ]
  }]},

  { path: '**', redirectTo: 'login' }
];