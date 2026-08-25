import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { startWith, switchMap } from 'rxjs';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { OperationsService } from '../../core/api/operations.service';

@Component({
  selector: 'app-audit',
  imports: [DatePipe],
  template: `
    <h1 class="page-title">Audit trail</h1>

    <table class="table">
      <thead>
        <tr>
          <th>Actor</th>
          <th>Action</th>
          <th>Target</th>
          <th>When</th>
        </tr>
      </thead>
      <tbody>
        @for (entry of result()?.data ?? []; track entry.id) {
          <tr>
            <td>{{ entry.actor }}</td>
            <td class="mono">{{ entry.action }}</td>
            <td>{{ entry.target }}</td>
            <td>{{ entry.created_at | date: 'medium' }}</td>
          </tr>
        } @empty {
          <tr>
            <td colspan="4" class="muted">No audit entries recorded yet.</td>
          </tr>
        }
      </tbody>
    </table>

    @if (result(); as page) {
      <div class="pager">
        <button type="button" [disabled]="page.meta.current_page <= 1" (click)="go(page.meta.current_page - 1)">
          Previous
        </button>
        <span class="muted">Page {{ page.meta.current_page }} of {{ page.meta.last_page }}</span>
        <button
          type="button"
          [disabled]="page.meta.current_page >= page.meta.last_page"
          (click)="go(page.meta.current_page + 1)"
        >
          Next
        </button>
      </div>
    }
  `,
  styles: `
    .pager {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-top: 14px;
      font-size: 13px;
    }
    .pager button {
      padding: 6px 12px;
      border: 1px solid var(--line);
      border-radius: 6px;
      background: #fff;
      cursor: pointer;
    }
    .pager button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
  `,
})
export class AuditComponent {
  private readonly operations = inject(OperationsService);

  readonly page = signal(1);

  readonly result = toSignal(
    toObservable(this.page).pipe(
      switchMap((page) => this.operations.auditLog(page)),
      startWith(null),
    ),
    { initialValue: null },
  );

  go(page: number): void {
    this.page.set(page);
  }
}
