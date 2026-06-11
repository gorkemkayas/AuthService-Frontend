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

  const actionLoading =
    createMutation.isPending || enableMutation.isPending || disableMutation.isPending;

  const sortedTenants = useMemo(
    () => [...tenants].sort((a, b) => a.id - b.id),
    [tenants]
  );

  const viewUsers = (tenantId: number) => navigate(routes.tenantUsers(tenantId));

  const toggleStatus = async (t: Tenant) => {
    const ok = window.confirm(
      t.isActive ? `Disable tenant "${t.name}"?` : `Enable tenant "${t.name}"?`
    );
    if (!ok) return;
    if (t.isActive) disableMutation.mutate(t.id);
    else enableMutation.mutate(t.id);
  };

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1
            className="text-xl font-bold tracking-tight"
            style={{ color: "var(--color-text-primary)", letterSpacing: "-0.02em" }}
          >
            Tenants
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-tertiary)" }}>
            Manage tenants and access their users.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} disabled={actionLoading}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M6.5 1.5v10M1.5 6.5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          New Tenant
        </Button>
      </div>

      {/* Table card */}
      <div className="kayas-card">
        <div className="px-2 py-2">
          {isLoading ? (
            <div className="text-sm p-4" style={{ color: "var(--color-text-tertiary)" }}>
              Loading tenants…
            </div>
          ) : sortedTenants.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
                style={{ background: "var(--color-surface-subtle)", border: "1px solid var(--color-border)" }}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ color: "var(--color-text-tertiary)" }}>
                  <path d="M3 18V8.5L10 3l7 5.5V18" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                  <rect x="7.5" y="12" width="5" height="6" rx="1" stroke="currentColor" strokeWidth="1.3"/>
                </svg>
              </div>
              <div className="text-sm font-medium" style={{ color: "var(--color-text-secondary)" }}>No tenants yet</div>
              <div className="text-xs mt-1" style={{ color: "var(--color-text-tertiary)" }}>Create your first tenant to get started.</div>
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
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedTenants.map((t) => (
                    <tr key={t.id}>
                      <td
                        style={{ color: "var(--color-text-tertiary)", fontFamily: "monospace", fontSize: 12 }}
                      >
                        #{t.id}
                      </td>
                      <td className="font-medium" style={{ color: "var(--color-text-primary)" }}>
                        {t.name}
                      </td>
                      <td>
                        {t.isActive ? (
                          <Badge variant="success">Active</Badge>
                        ) : (
                          <Badge variant="danger">Inactive</Badge>
                        )}
                      </td>
                      <td style={{ color: "var(--color-text-tertiary)" }}>
                        {formatDate(t.createdAt)}
                      </td>
                      <td>
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="secondary"
                            onClick={() => viewUsers(t.id)}
                            disabled={actionLoading}
                          >
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                              <circle cx="6" cy="4" r="2" stroke="currentColor" strokeWidth="1.2"/>
                              <path d="M2 10c0-2.2 1.8-4 4-4s4 1.8 4 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                            </svg>
                            Users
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
