import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { BehaviorSubject, startWith, switchMap } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { OperationsService } from '../../core/api/operations.service';
import { AuthService } from '../../core/auth/auth.service';
import { IncidentStatus } from '../../core/models/api.models';

@Component({
  selector: 'app-incidents',
  imports: [DatePipe],
  template: `
    <header class="page-head">
      <h1 class="page-title">Incidents</h1>

      <div class="filters">
        <label for="incident-status">Status</label>
        <select id="incident-status" [value]="status()" (change)="changeStatus($event)">
          <option value="">All</option>
          <option value="open">open</option>
          <option value="mitigated">mitigated</option>
          <option value="resolved">resolved</option>
        </select>
      </div>
    </header>

    <ul class="cards">
      @for (incident of incidents()?.data ?? []; track incident.id) {
        <li>
          <div class="cards__head">
            <span class="sev" [class]="'sev--' + incident.severity">{{ incident.severity }}</span>
            <h2>{{ incident.title }}</h2>
          </div>
          <p class="muted">
            {{ incident.application }} · owner {{ incident.owner ?? 'unassigned' }} · opened
            {{ incident.opened_at | date: 'short' }}
          </p>

          <div class="cards__actions">
            <span class="badge">{{ incident.status }}</span>
            @if (auth.can('admin', 'engineer')) {
              @for (next of transitions; track next) {
                @if (next !== incident.status) {
                  <button type="button" (click)="setStatus(incident.id, next)">Mark {{ next }}</button>
                }
              }
            }
          </div>
        </li>
      } @empty {
        <li class="muted">No incidents for this filter.</li>
      }
    </ul>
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
    select {
      padding: 8px 10px;
      border: 1px solid var(--line);
      border-radius: 6px;
      font: inherit;
    }
    .cards {
      display: grid;
      gap: 12px;
      margin: 18px 0 0;
      padding: 0;
      list-style: none;
    }
    .cards li {
      padding: 14px 16px;
      border: 1px solid var(--line);
      border-radius: 10px;
      background: #fff;
    }
    .cards__head {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .cards__head h2 {
      margin: 0;
      font-size: 16px;
    }
    .cards__actions {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      margin-top: 10px;
    }
    .cards__actions button {
      padding: 6px 10px;
      border: 1px solid var(--line);
      border-radius: 6px;
      background: #fff;
      font-size: 12px;
      cursor: pointer;
    }
    .sev {
      padding: 3px 8px;
      border-radius: 999px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
    }
    .sev--sev1 { background: #fce8e6; color: #b3261e; }
    .sev--sev2 { background: #fef7e0; color: #8a6100; }
    .sev--sev3 { background: #f1f3f4; color: #5f6368; }
  `,
})
export class IncidentsComponent {
  private readonly operations = inject(OperationsService);
  readonly auth = inject(AuthService);

  readonly transitions: IncidentStatus[] = ['open', 'mitigated', 'resolved'];
  readonly status = signal<IncidentStatus | ''>('');

  private readonly reload$ = new BehaviorSubject<void>(undefined);

  readonly incidents = toSignal(
    this.reload$.pipe(switchMap(() => this.operations.incidents(this.status())), startWith(null)),
    { initialValue: null },
  );

  changeStatus(event: Event): void {
    this.status.set((event.target as HTMLSelectElement).value as IncidentStatus | '');
    this.reload$.next();
  }

  setStatus(id: number, status: IncidentStatus): void {
    this.operations.updateIncidentStatus(id, status).subscribe({
      next: () => this.reload$.next(),
    });
  }
}
