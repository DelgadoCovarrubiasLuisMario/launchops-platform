import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-shell',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header class="topbar">
      <div class="topbar__brand">
        <span class="dot"></span>
        LaunchOps
      </div>

      <nav>
        <a routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
        <a routerLink="/deployments" routerLinkActive="active">Deployments</a>
        <a routerLink="/incidents" routerLinkActive="active">Incidents</a>
        @if (auth.can('admin', 'engineer')) {
          <a routerLink="/feature-flags" routerLinkActive="active">Feature flags</a>
        }
        @if (auth.can('admin')) {
          <a routerLink="/audit" routerLinkActive="active">Audit</a>
        }
      </nav>

      <div class="topbar__user">
        <span>{{ auth.user()?.name }} · {{ auth.user()?.role }}</span>
        <button type="button" (click)="logout()">Sign out</button>
      </div>
    </header>

    <main class="content">
      <router-outlet />
    </main>
  `,
  styles: `
    .topbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 16px;
      padding: 12px 20px;
      border-bottom: 1px solid var(--line);
      background: #fff;
    }
    .topbar__brand {
      display: flex;
      align-items: center;
      gap: 8px;
      font-weight: 700;
      letter-spacing: 0.02em;
    }
    .dot {
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--accent);
    }
    nav {
      display: flex;
      flex-wrap: wrap;
      gap: 4px;
      margin-right: auto;
    }
    nav a {
      padding: 7px 11px;
      border-radius: 6px;
      color: var(--muted);
      font-size: 14px;
      text-decoration: none;
    }
    nav a.active {
      background: var(--accent-soft);
      color: var(--accent);
      font-weight: 600;
    }
    .topbar__user {
      display: flex;
      align-items: center;
      gap: 10px;
      font-size: 13px;
      color: var(--muted);
    }
    .topbar__user button {
      padding: 6px 10px;
      border: 1px solid var(--line);
      border-radius: 6px;
      background: #fff;
      cursor: pointer;
    }
    .content {
      padding: 22px 20px 40px;
    }
  `,
})
export class ShellComponent {
  readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  logout(): void {
    this.auth.logout().subscribe({
      next: () => void this.router.navigate(['/login']),
      error: () => {
        this.auth.clearSession();
        void this.router.navigate(['/login']);
      },
    });
  }
}
