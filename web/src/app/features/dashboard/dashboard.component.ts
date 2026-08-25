import { Component, inject } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { catchError, of, startWith } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { OperationsService } from '../../core/api/operations.service';
import { DashboardSummary } from '../../core/models/api.models';

@Component({
  selector: 'app-dashboard',
  imports: [DecimalPipe],
  template: `
    <h1 class="page-title">Delivery health</h1>

    @if (summary(); as data) {
      <section class="kpis">
        <article>
          <p class="kpi__label">Deployments today</p>
          <p class="kpi__value">{{ data.deployments_today }}</p>
        </article>
        <article>
          <p class="kpi__label">Success rate</p>
          <p class="kpi__value">{{ data.success_rate | number: '1.0-1' }}%</p>
        </article>
        <article>
          <p class="kpi__label">Open incidents</p>
          <p class="kpi__value">{{ data.open_incidents }}</p>
        </article>
        <article>
          <p class="kpi__label">MTTR</p>
          <p class="kpi__value">{{ data.mean_time_to_recovery_minutes }} min</p>
        </article>
        <article>
          <p class="kpi__label">Enabled flags</p>
          <p class="kpi__value">{{ data.enabled_flags }}</p>
        </article>
      </section>

      <section class="panel">
        <h2>Deployments by status</h2>
        <ul class="bars">
          @for (row of statusRows(data); track row.label) {
            <li>
              <span class="bars__label">{{ row.label }}</span>
              <span class="bars__track">
                <span class="bars__fill" [style.width.%]="row.percentage"></span>
              </span>
              <span class="bars__count">{{ row.count }}</span>
            </li>
          }
        </ul>
      </section>
    } @else {
      <p class="muted">Loading operational metrics…</p>
    }
  `,
  styles: `
    .kpis {
      display: grid;
      gap: 12px;
      grid-template-columns: repeat(auto-fit, minmax(170px, 1fr));
    }
    .kpis article {
      padding: 16px;
      border: 1px solid var(--line);
      border-radius: 10px;
      background: #fff;
    }
    .kpi__label {
      margin: 0;
      font-size: 12px;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: var(--muted);
    }
    .kpi__value {
      margin: 8px 0 0;
      font-size: 26px;
      font-weight: 700;
    }
    .panel {
      margin-top: 22px;
      padding: 18px;
      border: 1px solid var(--line);
      border-radius: 10px;
      background: #fff;
    }
    .panel h2 {
      margin: 0 0 14px;
      font-size: 15px;
    }
    .bars {
      display: grid;
      gap: 10px;
      margin: 0;
      padding: 0;
      list-style: none;
    }
    .bars li {
      display: grid;
      grid-template-columns: 110px 1fr 40px;
      align-items: center;
      gap: 10px;
      font-size: 13px;
    }
    .bars__track {
      height: 8px;
      border-radius: 999px;
      background: var(--accent-soft);
      overflow: hidden;
    }
    .bars__fill {
      display: block;
      height: 100%;
      background: var(--accent);
    }
    .bars__count {
      text-align: right;
      font-variant-numeric: tabular-nums;
    }
  `,
})
export class DashboardComponent {
  private readonly operations = inject(OperationsService);

  readonly summary = toSignal(
    this.operations.summary().pipe(
      startWith(null),
      catchError(() => of(null)),
    ),
    { initialValue: null },
  );

  statusRows(data: DashboardSummary): Array<{ label: string; count: number; percentage: number }> {
    const entries = Object.entries(data.deployments_by_status);
    const total = entries.reduce((sum, [, count]) => sum + count, 0) || 1;

    return entries.map(([label, count]) => ({
      label: label.replace('_', ' '),
      count,
      percentage: Math.round((count / total) * 100),
    }));
  }
}
