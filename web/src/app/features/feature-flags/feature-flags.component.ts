import { Component, inject } from '@angular/core';
import { BehaviorSubject, startWith, switchMap } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { OperationsService } from '../../core/api/operations.service';
import { AuthService } from '../../core/auth/auth.service';

@Component({
  selector: 'app-feature-flags',
  template: `
    <h1 class="page-title">Feature flags</h1>

    <table class="table">
      <thead>
        <tr>
          <th>Key</th>
          <th>Name</th>
          <th>Rollout</th>
          <th>State</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        @for (flag of flags()?.data ?? []; track flag.id) {
          <tr>
            <td class="mono">{{ flag.key }}</td>
            <td>
              {{ flag.name }}
              <span class="muted block">{{ flag.description }}</span>
            </td>
            <td>{{ flag.rollout_percentage }}%</td>
            <td>
              <span class="badge" [class.badge--succeeded]="flag.enabled" [class.badge--queued]="!flag.enabled">
                {{ flag.enabled ? 'enabled' : 'disabled' }}
              </span>
            </td>
            <td class="right">
              @if (auth.can('admin', 'engineer')) {
                <button type="button" (click)="toggle(flag.id, !flag.enabled)">
                  {{ flag.enabled ? 'Disable' : 'Enable' }}
                </button>
              }
            </td>
          </tr>
        } @empty {
          <tr>
            <td colspan="5" class="muted">No feature flags configured.</td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    .block {
      display: block;
      font-size: 12px;
    }
    .right {
      text-align: right;
    }
    button {
      padding: 6px 12px;
      border: 1px solid var(--line);
      border-radius: 6px;
      background: #fff;
      font-size: 12px;
      cursor: pointer;
    }
    .badge--succeeded { background: #e6f4ea; color: #1b7f3b; }
    .badge--queued { background: #f1f3f4; color: #5f6368; }
  `,
})
export class FeatureFlagsComponent {
  private readonly operations = inject(OperationsService);
  readonly auth = inject(AuthService);

  private readonly reload$ = new BehaviorSubject<void>(undefined);

  readonly flags = toSignal(
    this.reload$.pipe(switchMap(() => this.operations.featureFlags()), startWith(null)),
    { initialValue: null },
  );

  toggle(id: number, enabled: boolean): void {
    this.operations.toggleFlag(id, enabled).subscribe({
      next: () => this.reload$.next(),
    });
  }
}
