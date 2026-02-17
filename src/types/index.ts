export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken: string;
}

export interface Tenant {
  id: number;
  name: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string | null;
}

export interface CreateTenantRequest {
  name: string;
  domain: string;
}

export interface User {
  id: string;
  name: string;
  surname: string;
  email: string;
  tenantId: number;
  createdAt: string;
}

export interface CreateUserRequest {
  name: string;
  surname: string;
  email: string;
  password: string;
  tenantId: number;
}

export interface ApiResponse<T> {
  data: T;
  success: boolean;
  message: string;
  errorCode?: string;
}

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface RoleDto {
  id: string;
  name: string;
  createdAt?: string;
  updatedAt?: string | null;
  isDeleted?: boolean;
}