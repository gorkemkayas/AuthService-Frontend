import api from "../api/axios";
import type { ApiResponse, RoleDto } from "../types";

export async function getRolesApi() {
  const res = await api.get<ApiResponse<RoleDto[]>>("/admin/Roles");
  return res.data;
}

export async function getUserRolesApi(tenantId: number, userId: string) {
  const res = await api.get<ApiResponse<string[]>>(
    `/admin/tenants/${tenantId}/Users/${userId}/roles`
  );
  return res.data;
}
