export type Role = 'admin' | 'engineer' | 'viewer';

export interface AuthUser {
  id: number;
  name: string;
  email: string;
  role: Role;
}

export interface LoginResponse {
  token: string;
  user: AuthUser;
}

export type DeploymentStatus = 'queued' | 'running' | 'succeeded' | 'failed' | 'rolled_back';

export interface Deployment {
  id: number;
  application: string;
  environment: string;
  version: string;
  status: DeploymentStatus;
  triggered_by: string;
  duration_seconds: number | null;
  created_at: string;
}

export type IncidentSeverity = 'sev1' | 'sev2' | 'sev3';
export type IncidentStatus = 'open' | 'mitigated' | 'resolved';

export interface Incident {
  id: number;
  title: string;
  application: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  owner: string | null;
  opened_at: string;
  resolved_at: string | null;
}

export interface FeatureFlag {
  id: number;
  key: string;
  name: string;
  description: string | null;
  enabled: boolean;
  rollout_percentage: number;
  updated_at: string;
}

export interface AuditLogEntry {
  id: number;
  actor: string;
  action: string;
  target: string;
  created_at: string;
}

export interface DashboardSummary {
  deployments_today: number;
  success_rate: number;
  open_incidents: number;
  mean_time_to_recovery_minutes: number;
  enabled_flags: number;
  deployments_by_status: Record<DeploymentStatus, number>;
}

export interface Paginated<T> {
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}
