// ─────────────────────────────────────────────────────────────────────────────
// UICS TypeScript Types — mirrors Laravel API Resources
// ─────────────────────────────────────────────────────────────────────────────

// ── Auth ─────────────────────────────────────────────────────────────────────

export interface User {
  id: number;
  name: string;
  email: string;
  phone: string | null;
  avatar: string | null;
  status: 'active' | 'inactive';
  last_login_at: string | null;
  created_at: string;
  is_super_admin: boolean;
  roles: Role[];
  permissions: string[];
}

export interface AuthState {
  user: User | null;
  token: string | null;
}

// ── Roles & Permissions ───────────────────────────────────────────────────────

export interface Role {
  id: number;
  name: string;
  is_system: boolean;
  permissions: string[];
  users_count?: number;
  created_at: string;
}

export interface PermissionGroup {
  label: string;
  permissions: string[];
}

// ── Locations ────────────────────────────────────────────────────────────────

export interface Location {
  id: number;
  name: string;
  type: 'warehouse' | 'shop' | 'both';
  address: string | null;
  phone: string | null;
  is_active: boolean;
  is_default: boolean;
  created_at: string;
}

// ── API Response Envelopes ────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: Record<string, string[]>;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

// ── Activity Log ─────────────────────────────────────────────────────────────

export interface ActivityLog {
  id: number;
  description: string;
  log_name: string;
  causer: { id: number; name: string } | null;
  created_at: string;
}

// ── Create / Update DTOs ─────────────────────────────────────────────────────

export interface CreateUserPayload {
  name: string;
  email: string;
  password: string;
  phone?: string;
  role: string;
  permissions?: string[];
}

export interface UpdateUserPayload {
  name?: string;
  email?: string;
  password?: string;
  phone?: string;
  role?: string;
  permissions?: string[];
}

export interface CreateRolePayload {
  name: string;
  permissions: string[];
}

export interface UpdateRolePayload {
  name?: string;
  permissions?: string[];
}

// ── Dashboard Widgets ────────────────────────────────────────────────────────

export interface DashboardSummary {
  finance: {
    revenue_today: number;
    revenue_month: number;
    profit: number;
    expenses: number;
    total_due: number;
  };
  sales: {
    online_revenue: number;
    pos_revenue: number;
    total_orders: number;
    pipeline: {
      pending: number;
      processing: number;
      shipped: number;
      delivered: number;
    };
  };
  inventory: {
    total_products: number;
    finished_stock: number;
    low_stock_alerts: {
      id: number;
      name: string;
      sku: string;
      stock: number;
      unit: string;
    }[];
  };
  operations: {
    raw_material_stock: number;
    pending_pos: number;
    active_work_orders: number;
    units_in_progress: number;
  };
  hr: {
    total_workers: number;
    present_today: number;
    absent_today: number;
    pending_payroll: number;
  };
}

// ── Nav ──────────────────────────────────────────────────────────────────────

export interface NavItem {
  label: string;
  href: string;
  icon: string;
  permission?: string;
  children?: NavItem[];
}
