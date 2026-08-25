import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BehaviorSubject, finalize, startWith, switchMap } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { OperationsService } from '../../core/api/operations.service';
import { AuthService } from '../../core/auth/auth.service';
import { DeploymentStatus } from '../../core/models/api.models';

@Component({
  selector: 'app-deployments',
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    <header class="page-head">
      <h1 class="page-title">Deployments</h1>

      <div class="filters">
        <label for="status">Status</label>
        <select id="status" [value]="status()" (change)="changeStatus($event)">
          <option value="">All</option>
          @for (option of statusOptions; track option) {
            <option [value]="option">{{ option.replace('_', ' ') }}</option>
          }
        </select>
      </div>
    </header>

    @if (auth.can('admin', 'engineer')) {
      <form class="trigger" [formGroup]="form" (ngSubmit)="trigger()">
        <div>
          <label for="application">Application</label>
          <input id="application" formControlName="application" placeholder="checkout-api" />
        </div>
        <div>
          <label for="environment">Environment</label>
          <select id="environment" formControlName="environment">
            <option value="staging">staging</option>
            <option value="qa">qa</option>
            <option value="production">production</option>
          </select>
        </div>
        <div>
          <label for="version">Version</label>
          <input id="version" formControlName="version" placeholder="v1.4.2" />
        </div>
        <button type="submit" [disabled]="form.invalid || submitting()">Queue deployment</button>
      </form>

      @if (formError()) {
        <p class="error">{{ formError() }}</p>
      }
    }

    <table class="table">
      <thead>
        <tr>
          <th>Application</th>
          <th>Environment</th>
          <th>Version</th>
          <th>Status</th>
          <th>Triggered by</th>
          <th>Created</th>
        </tr>
      </thead>
      <tbody>
        @for (deployment of page()?.data ?? []; track deployment.id) {
          <tr>
            <td>{{ deployment.application }}</td>
            <td>{{ deployment.environment }}</td>
            <td class="mono">{{ deployment.version }}</td>
            <td><span class="badge" [class]="'badge--' + deployment.status">{{ deployment.status.replace('_', ' ') }}</span></td>
            <td>{{ deployment.triggered_by }}</td>
            <td>{{ deployment.created_at | date: 'short' }}</td>
          </tr>
        } @empty {
          <tr>
            <td colspan="6" class="muted">No deployments match the current filter.</td>
          </tr>
        }
      </tbody>
    </table>
  `,
  styles: `
    .page-head {
      display: flex;
      flex-wrap: wrap;
      align-items: end;
      justify-content: space-between;
      gap: 12px;
    }
    .filters {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: 13px;
    }
    select,
    input {
      padding: 8px 10px;
      border: 1px solid var(--line);
      border-radius: 6px;
      font: inherit;
    }
    .trigger {
      display: flex;
      flex-wrap: wrap;
      align-items: end;
      gap: 12px;
      margin: 16px 0;
      padding: 14px;
      border: 1px solid var(--line);
      border-radius: 10px;
      background: #fff;
    }
    .trigger label {
      display: block;
      margin-bottom: 4px;
      font-size: 12px;
      font-weight: 600;
      color: var(--muted);
    }
    .trigger button {
      padding: 9px 14px;
      border: 0;
      border-radius: 6px;
      background: var(--accent);
      color: #fff;
      font-weight: 600;
      cursor: pointer;
    }
    .trigger button:disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }
    .badge--succeeded { background: #e6f4ea; color: #1b7f3b; }
    .badge--failed { background: #fce8e6; color: #b3261e; }
    .badge--running { background: #e8f0fe; color: #1a53c0; }
    .badge--queued { background: #f1f3f4; color: #5f6368; }
    .badge--rolled_back { background: #fef7e0; color: #8a6100; }
  `,
})
export class DeploymentsComponent {
  private readonly operations = inject(OperationsService);
  readonly auth = inject(AuthService);

  readonly statusOptions: DeploymentStatus[] = ['queued', 'running', 'succeeded', 'failed', 'rolled_back'];
  readonly status = signal<DeploymentStatus | ''>('');
  readonly submitting = signal(false);
  readonly formError = signal<string | null>(null);

  private readonly reload$ = new BehaviorSubject<void>(undefined);

  readonly page = toSignal(
    this.reload$.pipe(switchMap(() => this.operations.deployments({ status: this.status() })), startWith(null)),
    { initialValue: null },
  );

  readonly form = inject(FormBuilder).nonNullable.group({
    application: ['checkout-api', [Validators.required]],
    environment: ['staging', [Validators.required]],
    version: ['v1.4.2', [Validators.required, Validators.pattern(/^v?\d+\.\d+\.\d+$/)]],
  });

  changeStatus(event: Event): void {
    this.status.set((event.target as HTMLSelectElement).value as DeploymentStatus | '');
    this.reload$.next();
  }

  trigger(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.formError.set(null);

    this.operations
      .createDeployment(this.form.getRawValue())
      .pipe(finalize(() => this.submitting.set(false)))
      .subscribe({
        next: () => this.reload$.next(),
        error: (error: { error?: { message?: string } }) =>
          this.formError.set(error.error?.message ?? 'The deployment could not be queued.'),
      });
  }
}
