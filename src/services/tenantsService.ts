import api from "../api/axios";
import type { ApiResponse, Tenant, CreateTenantRequest } from "../types";

export async function getTenantsApi() {
  const res = await api.get<ApiResponse<Tenant[]>>("/admin/Tenants");
  return res.data;
}

export async function enableTenantApi(id: number) {
  const res = await api.post<ApiResponse<null>>(`/admin/Tenants/${id}/enable`, {});
  return res.data;
}

export async function disableTenantApi(id: number) {
  const res = await api.post<ApiResponse<null>>(`/admin/Tenants/${id}/disable`, {});
  return res.data;
}

export async function createTenantApi(payload: CreateTenantRequest) {
  const res = await api.post<ApiResponse<Tenant>>("/admin/Tenants", payload);
  return res.data;
}

