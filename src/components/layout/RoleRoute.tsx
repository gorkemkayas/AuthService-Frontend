import { Navigate } from "react-router-dom";
import { useAuthStore, type AppRole } from "../../stores/authStore";
import { routes } from "../../utils/routes";

export default function RoleRoute({
  roles,
  children,
}: {
  roles: AppRole[];
  children: React.ReactNode;
}) {
  const user = useAuthStore((s) => s.user);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  if (!isAuthenticated) return <Navigate to={routes.login} replace />;

  if (!user || !roles.includes(user.role)) {
    // Yetkin yoksa dashboard'a at
    return <Navigate to={routes.dashboard} replace />;
  }

  return <>{children}</>;
}
