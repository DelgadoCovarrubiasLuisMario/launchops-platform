import { Routes } from '@angular/router';
import { authGuard, roleGuard } from './core/auth/auth.guards';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./features/shell/shell.component').then((m) => m.ShellComponent),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
      },
      {
        path: 'deployments',
        loadComponent: () =>
          import('./features/deployments/deployments.component').then((m) => m.DeploymentsComponent),
      },
      {
        path: 'incidents',
        loadComponent: () => import('./features/incidents/incidents.component').then((m) => m.IncidentsComponent),
      },
      {
        path: 'feature-flags',
        canActivate: [roleGuard('admin', 'engineer')],
        loadComponent: () =>
          import('./features/feature-flags/feature-flags.component').then((m) => m.FeatureFlagsComponent),
      },
      {
        path: 'audit',
        canActivate: [roleGuard('admin')],
        loadComponent: () => import('./features/audit/audit.component').then((m) => m.AuditComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
