import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { routes } from "../utils/routes";
import { getTenantsApi } from "../services/tenantsService";
import { getErrorMessage } from "../utils/errors";
import { formatDate } from "../utils/date";

function StatCard({
  title,
  value,
  subtitle,
  icon,
}: {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="stat-card">
      <div className="flex items-start justify-between mb-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center"
          style={{ background: "var(--color-surface-subtle)", border: "1px solid var(--color-border)" }}
        >
          {icon}
        </div>
      </div>
      <div
        className="text-2xl font-bold tracking-tight"
        style={{ color: "var(--color-text-primary)", letterSpacing: "-0.02em" }}
      >
        {value}
      </div>
      <div className="text-sm font-medium mt-1" style={{ color: "var(--color-text-primary)" }}>
        {title}
      </div>
      {subtitle && (
        <div className="text-xs mt-0.5" style={{ color: "var(--color-text-tertiary)" }}>
          {subtitle}
        </div>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["tenants"],
    queryFn: getTenantsApi,
  });

  const tenants = data?.data ?? [];
  const totalTenants = tenants.length;
  const activeTenants = tenants.filter((t) => t.isActive).length;
  const inactiveTenants = totalTenants - activeTenants;

  const last5Tenants = [...tenants]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  if (isError) {
    toast.error(getErrorMessage(error));
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Page header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1
            className="text-xl font-bold tracking-tight"
            style={{ color: "var(--color-text-primary)", letterSpacing: "-0.02em" }}
          >
            Dashboard
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-tertiary)" }}>
            Overview of your tenants and system activity.
          </p>
        </div>

        <Link
          to={routes.tenants}
          className="kayas-btn kayas-btn-secondary text-xs"
        >
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M2 6.5h9M7.5 3l3.5 3.5L7.5 10" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          View Tenants
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Tenants"
          value={isLoading ? "—" : totalTenants}
          subtitle="All tenants in the system"
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: "var(--color-text-secondary)" }}>
              <rect x="1.5" y="1.5" width="5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="9.5" y="1.5" width="5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="1.5" y="9.5" width="5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
              <rect x="9.5" y="9.5" width="5" height="5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
            </svg>
          }
        />
        <StatCard
          title="Active Tenants"
          value={isLoading ? "—" : activeTenants}
          subtitle="Currently enabled"
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: "var(--color-success)" }}>
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M5 8l2 2 4-4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          }
        />
        <StatCard
          title="Inactive Tenants"
          value={isLoading ? "—" : inactiveTenants}
          subtitle="Currently disabled"
          icon={
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" style={{ color: "var(--color-danger)" }}>
              <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M6 6l4 4M10 6l-4 4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
          }
        />
      </div>

      {/* Recent tenants */}
      <div className="kayas-card">
        <div
          className="flex items-center justify-between px-5 py-4"
          style={{ borderBottom: "1px solid var(--color-border)" }}
        >
          <div>
            <div className="font-semibold text-sm" style={{ color: "var(--color-text-primary)" }}>
              Recent Tenants
            </div>
            <div className="text-xs mt-0.5" style={{ color: "var(--color-text-tertiary)" }}>
              Last 5 created tenants
            </div>
          </div>
        </div>

        <div className="px-2 py-2">
          {isLoading ? (
            <div className="text-sm p-4" style={{ color: "var(--color-text-tertiary)" }}>
              Loading tenants…
            </div>
          ) : totalTenants === 0 ? (
            <div className="text-sm p-4" style={{ color: "var(--color-text-tertiary)" }}>
              No tenants found.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="kayas-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {last5Tenants.map((t) => (
                    <tr key={t.id}>
                      <td style={{ color: "var(--color-text-tertiary)", fontFamily: "monospace", fontSize: 12 }}>
                        #{t.id}
                      </td>
                      <td className="font-medium" style={{ color: "var(--color-text-primary)" }}>
                        {t.name}
                      </td>
                      <td>
                        <span className={t.isActive ? "kayas-badge kayas-badge-success" : "kayas-badge kayas-badge-danger"}>
                          {t.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td style={{ color: "var(--color-text-tertiary)" }}>
                        {formatDate(t.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {isError && (
            <div className="p-4 text-xs" style={{ color: "var(--color-danger)" }}>
              Failed to load tenants.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
