import { Navigate, Route, Routes } from "react-router-dom";
import { useEffect } from "react";

import { routes } from "./utils/routes";
import { useAuthStore } from "./stores/authStore";

import ProtectedRoute from "./components/layout/ProtectedRoute";
import RoleRoute from "./components/layout/RoleRoute";
import Layout from "./components/layout/Layout";

import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import TenantsPage from "./pages/TenantsPage";
import TenantUsersPage from "./pages/TenantUsersPage";



export default function App() {
  const hydrateFromStorage = useAuthStore((s) => s.hydrateFromStorage);

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  return (
    <Routes>
      {/* Public */}
      <Route path={routes.login} element={<LoginPage />} />

      {/* Protected (Layout wrapper) */}
      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path={routes.dashboard} element={<DashboardPage />} />

        {/* SuperAdmin Only */}
        <Route
          path={routes.tenants}
          element={
            <RoleRoute roles={["SuperAdmin"]}>
              <TenantsPage />
            </RoleRoute>
          }
        />

        {/* Users page: SuperAdmin + TenantAdmin */}
        <Route
          path="/tenants/:tenantId/users"
          element={
            <RoleRoute roles={["SuperAdmin", "TenantAdmin"]}>
              <TenantUsersPage />
            </RoleRoute>
          }
        />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to={routes.dashboard} replace />} />
    </Routes>
  );
}
