export const routes = {
  login: "/login",
  dashboard: "/",
  tenants: "/tenants",
  tenantUsers: (tenantId: number | string) => `/tenants/${tenantId}/users`,
};
