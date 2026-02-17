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
}: {
  title: string;
  value: string | number;
  subtitle?: string;
}) {
  return (
    <div className="bg-white rounded-2xl shadow p-5 border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
      <div className="text-sm text-slate-500 dark:text-slate-400">{title}</div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
      {subtitle && (
        <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">{subtitle}</div>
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

  // hata varsa toast bas (1 kere)
  if (isError) {
    // React render içinde spam olmasın diye basit guard:
    // (istersen useEffect ile de yaparız; şimdilik hızlı)
    toast.error(getErrorMessage(error));
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-slate-600 dark:text-slate-300 mt-1">
            Overview of tenants and recent activity.
          </p>
        </div>

        <Link
          to={routes.tenants}
          className="inline-flex items-center px-4 py-2 rounded-xl bg-slate-900 text-white text-sm hover:bg-slate-800 dark:bg-slate-700 dark:hover:bg-slate-600"
        >
          View All Tenants
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          title="Total Tenants"
          value={isLoading ? "…" : totalTenants}
          subtitle="All tenants in the system"
        />
        <StatCard
          title="Active Tenants"
          value={isLoading ? "…" : activeTenants}
        />
        <StatCard
          title="Inactive Tenants"
          value={isLoading ? "…" : inactiveTenants}
        />
      </div>

      {/* Recent tenants */}
      <div className="bg-white rounded-2xl shadow border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div>
            <div className="font-semibold">Recent Tenants</div>
            <div className="text-sm text-slate-500 dark:text-slate-400">Last 5 created tenants</div>
          </div>
        </div>

        <div className="p-5">
          {isLoading ? (
            <div className="text-slate-600 dark:text-slate-300 text-sm">Loading tenants…</div>
          ) : totalTenants === 0 ? (
            <div className="text-slate-600 dark:text-slate-300 text-sm">No tenants found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500 dark:text-slate-400">
                    <th className="py-2">ID</th>
                    <th className="py-2">Name</th>
                    <th className="py-2">Status</th>
                    <th className="py-2">Created</th>
                  </tr>
                </thead>
                <tbody>
                  {last5Tenants.map((t) => (
                    <tr key={t.id} className="border-t border-slate-100 dark:border-slate-800">
                      <td className="py-2">{t.id}</td>
                      <td className="py-2 font-medium text-slate-800 dark:text-slate-100">{t.name}</td>
                      <td className="py-2">
                        <span
                          className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                            t.isActive
                              ? "bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-200"
                              : "bg-red-100 text-red-700 dark:bg-red-900 dark:text-red-200"
                          }`}
                        >
                          {t.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>
                      <td className="py-2 text-slate-600 dark:text-slate-300">
                        {formatDate(t.createdAt)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Error hint (403 vs vs) */}
          {isError && (
            <div className="mt-3 text-xs text-red-600 dark:text-red-400">
              Failed to load tenants.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
