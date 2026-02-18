import api from "../api/axios";
import type { ApiResponse, LoginRequest, LoginResponse } from "../types";

export async function loginApi(payload: LoginRequest) {
  const res = await api.post<ApiResponse<LoginResponse>>("/System/login", payload);
  return res.data;
}

export async function logoutApi() {
  const res = await api.post<ApiResponse<null>>("/Auth/logout", {});
  return res.data;
}

export async function logoutAllApi() {
  const res = await api.post<ApiResponse<null>>("/Auth/logout/all", {});
  return res.data;
}
