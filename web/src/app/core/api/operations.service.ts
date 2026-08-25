import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  AuditLogEntry,
  DashboardSummary,
  Deployment,
  DeploymentStatus,
  FeatureFlag,
  Incident,
  IncidentStatus,
  Paginated,
} from '../models/api.models';

export interface DeploymentFilters {
  status?: DeploymentStatus | '';
  environment?: string;
  page?: number;
}

export interface NewDeployment {
  application: string;
  environment: string;
  version: string;
}

@Injectable({ providedIn: 'root' })
export class OperationsService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  summary(): Observable<DashboardSummary> {
    return this.http.get<DashboardSummary>(`${this.base}/dashboard/summary`);
  }

  deployments(filters: DeploymentFilters = {}): Observable<Paginated<Deployment>> {
    let params = new HttpParams();

    if (filters.status) {
      params = params.set('status', filters.status);
    }
    if (filters.environment) {
      params = params.set('environment', filters.environment);
    }
    if (filters.page) {
      params = params.set('page', filters.page);
    }

    return this.http.get<Paginated<Deployment>>(`${this.base}/deployments`, { params });
  }

  createDeployment(payload: NewDeployment): Observable<{ data: Deployment }> {
    return this.http.post<{ data: Deployment }>(`${this.base}/deployments`, payload);
  }

  incidents(status?: IncidentStatus | ''): Observable<{ data: Incident[] }> {
    const params = status ? new HttpParams().set('status', status) : undefined;
    return this.http.get<{ data: Incident[] }>(`${this.base}/incidents`, { params });
  }

  updateIncidentStatus(id: number, status: IncidentStatus): Observable<{ data: Incident }> {
    return this.http.patch<{ data: Incident }>(`${this.base}/incidents/${id}`, { status });
  }

  featureFlags(): Observable<{ data: FeatureFlag[] }> {
    return this.http.get<{ data: FeatureFlag[] }>(`${this.base}/feature-flags`);
  }

  toggleFlag(id: number, enabled: boolean): Observable<{ data: FeatureFlag }> {
    return this.http.patch<{ data: FeatureFlag }>(`${this.base}/feature-flags/${id}`, { enabled });
  }

  auditLog(page = 1): Observable<Paginated<AuditLogEntry>> {
    const params = new HttpParams().set('page', page);
    return this.http.get<Paginated<AuditLogEntry>>(`${this.base}/audit-logs`, { params });
  }
}
