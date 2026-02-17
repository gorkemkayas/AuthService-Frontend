import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import Button from "../components/common/Button";
import Badge from "../components/common/Badge";
import CreateTenantModal from "../components/modals/CreateTenantModal";

import { routes } from "../utils/routes";
import { formatDate } from "../utils/date";
import { getErrorMessage } from "../utils/errors";

import {
  createTenantApi,
  disableTenantApi,
  enableTenantApi,
  getTenantsApi,
} from "../services/tenantsService";
import type { CreateTenantRequest, Tenant } from "../types";

export default function TenantsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [createOpen, setCreateOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["tenants"],
    queryFn: getTenantsApi,
  });

  const tenants = data?.data ?? [];

  const createMutation = useMutation({
    mutationFn: (payload: CreateTenantRequest) => createTenantApi(payload),
    onSuccess: (res) => {
      if (!res.success) {
        toast.error(res.message || "Create tenant failed");
        return;
      }
      toast.success("Tenant created");
      qc.invalidateQueries({ queryKey: ["tenants"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const enableMutation = useMutation({
    mutationFn: (id: number) => enableTenantApi(id),
    onSuccess: (res) => {
      if (!res.success) toast.error(res.message || "Enable failed");
      else toast.success("Tenant enabled");
      qc.invalidateQueries({ queryKey: ["tenants"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const disableMutation = useMutation({
    mutationFn: (id: number) => disableTenantApi(id),
    onSuccess: (res) => {
      if (!res.success) toast.error(res.message || "Disable failed");
      else toast.success("Tenant disabled");
      qc.invalidateQueries({ queryKey: ["tenants"] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const actionLoading = createMutation.isPending || enableMutation.isPending || disableMutation.isPending;

  const sortedTenants = useMemo(() => {
    return [...tenants].sort((a, b) => a.id - b.id);
  }, [tenants]);

  const viewUsers = (tenantId: number) => {
    navigate(routes.tenantUsers(tenantId));
  };

  const toggleStatus = async (t: Tenant) => {
    const ok = window.confirm(
      t.isActive
        ? `Disable tenant "${t.name}"?`
        : `Enable tenant "${t.name}"?`
    );
    if (!ok) return;

    if (t.isActive) disableMutation.mutate(t.id);
    else enableMutation.mutate(t.id);
  };

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Tenants</h1>
          <p className="text-slate-600 dark:text-slate-300 mt-1">Manage tenants and access users.</p>
        </div>

        <Button onClick={() => setCreateOpen(true)} disabled={actionLoading}>
          Create Tenant
        </Button>
      </div>

      <div className="bg-white rounded-2xl shadow border border-slate-100 dark:bg-slate-900 dark:border-slate-800">
        <div className="p-5">
          {isLoading ? (
            <div className="text-slate-600 dark:text-slate-300 text-sm">Loading tenants…</div>
          ) : sortedTenants.length === 0 ? (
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
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTenants.map((t) => (
                    <tr key={t.id} className="border-t border-slate-100 dark:border-slate-800">
                      <td className="py-2">{t.id}</td>
                      <td className="py-2 font-medium text-slate-800 dark:text-slate-100">{t.name}</td>
                      <td className="py-2">
                        {t.isActive ? (
                          <Badge variant="success">Active</Badge>
                        ) : (
                          <Badge variant="danger">Inactive</Badge>
                        )}
                      </td>
                      <td className="py-2 text-slate-600 dark:text-slate-300">{formatDate(t.createdAt)}</td>

                      <td className="py-2">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="secondary"
                            onClick={() => viewUsers(t.id)}
                            disabled={actionLoading}
                          >
                            View Users
                          </Button>

                          <Button
                            variant={t.isActive ? "danger" : "primary"}
                            onClick={() => toggleStatus(t)}
                            disabled={actionLoading}
                          >
                            {t.isActive ? "Disable" : "Enable"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <CreateTenantModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        loading={createMutation.isPending}
        onSubmit={async (payload) => {
          await createMutation.mutateAsync(payload);
        }}
      />
    </div>
  );
}
