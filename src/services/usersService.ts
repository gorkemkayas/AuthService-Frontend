import api from "../api/axios";
import type { ApiResponse, PagedResult, User, CreateUserRequest } from "../types";

export async function getTenantUsersApi(tenantId: number, page: number, pageSize: number) {
  const res = await api.get<ApiResponse<PagedResult<User>>>(
    `/admin/tenants/${tenantId}/Users?page=${page}&pageSize=${pageSize}`
  );
  return res.data;
}

export async function createTenantUserApi(tenantId: number, payload: CreateUserRequest) {
  const res = await api.post<ApiResponse<User>>(`/admin/tenants/${tenantId}/Users`, payload);
  return res.data;
}

export async function assignUserRolesApi(tenantId: number, userId: string, roles: string[]) {
  const res = await api.post<ApiResponse<null>>(
    `/admin/tenants/${tenantId}/Users/${userId}/roles`,
    roles
  );
  return res.data;
}