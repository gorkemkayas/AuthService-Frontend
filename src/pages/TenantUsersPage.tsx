import { Link, useParams } from "react-router-dom";
import { useMemo, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

import Button from "../components/common/Button";
import Pagination from "../components/common/Pagination";
import CreateUserModal from "../components/modals/CreateUserModal";
import AssignRolesModal from "../components/modals/AssignRolesModal";

import { routes } from "../utils/routes";
import { formatDate } from "../utils/date";
import { getErrorMessage } from "../utils/errors";

import {
  assignUserRolesApi,
  createTenantUserApi,
  getTenantUsersApi,
} from "../services/usersService";
import type { CreateUserRequest, User } from "../types";

export default function TenantUsersPage() {
  const params = useParams();
  const tenantId = Number(params.tenantId);
  const qc = useQueryClient();

  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(25);
  const [createOpen, setCreateOpen] = useState(false);
  const [rolesOpen, setRolesOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["tenantUsers", tenantId, page, pageSize],
    queryFn: () => getTenantUsersApi(tenantId, page, pageSize),
    enabled: Number.isFinite(tenantId) && tenantId > 0,
    placeholderData: keepPreviousData,
  });

  const paged = data?.data;
  const users = paged?.items ?? [];
  const totalCount = paged?.totalCount ?? 0;

  const createMutation = useMutation({
    mutationFn: (payload: CreateUserRequest) => createTenantUserApi(tenantId, payload),
    onSuccess: (res) => {
      if (!res.success) {
        toast.error(res.message || "Create user failed");
        return;
      }
      toast.success("User created");
      qc.invalidateQueries({ queryKey: ["tenantUsers", tenantId] });
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const assignRolesMutation = useMutation({
    mutationFn: (args: { userId: string; roles: string[] }) =>
      assignUserRolesApi(tenantId, args.userId, args.roles),
    onSuccess: (res) => {
      if (!res.success) {
        toast.error(res.message || "Assign roles failed");
        return;
      }
      toast.success("Roles updated");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const openRoles = (u: User) => {
    setSelectedUser(u);
    setRolesOpen(true);
  };

  const actionLoading = createMutation.isPending || assignRolesMutation.isPending;
  const title = useMemo(() => `Tenant #${tenantId}`, [tenantId]);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Link
              to={routes.tenants}
              className="flex items-center gap-1 text-xs transition-colors"
              style={{ color: "var(--color-text-tertiary)" }}
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M8 10L4 6l4-4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Tenants
            </Link>
            <span style={{ color: "var(--color-border-strong)" }}>/</span>
            <span className="text-xs font-medium" style={{ color: "var(--color-text-secondary)" }}>
              {title}
            </span>
          </div>
          <h1
            className="text-xl font-bold tracking-tight"
            style={{ color: "var(--color-text-primary)", letterSpacing: "-0.02em" }}
          >
            Users
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--color-text-tertiary)" }}>
            Manage users and roles for {title}.
          </p>
        </div>
        <Button onClick={() => setCreateOpen(true)} disabled={actionLoading}>
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
            <path d="M6.5 1.5v10M1.5 6.5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          New User
        </Button>
      </div>

      {/* Table card */}
      <div className="kayas-card">
        <div className="px-2 py-2">
          {isLoading ? (
            <div className="text-sm p-4" style={{ color: "var(--color-text-tertiary)" }}>
              Loading users…
            </div>
          ) : users.length === 0 ? (
            <div className="flex flex-col items-center py-12 text-center">
              <div
                className="w-12 h-12 rounded-xl flex items-center justify-center mb-3"
                style={{ background: "var(--color-surface-subtle)", border: "1px solid var(--color-border)" }}
              >
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ color: "var(--color-text-tertiary)" }}>
                  <circle cx="10" cy="7" r="3" stroke="currentColor" strokeWidth="1.3"/>
                  <path d="M4 17c0-3.3 2.7-6 6-6s6 2.7 6 6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                </svg>
              </div>
              <div className="text-sm font-medium" style={{ color: "var(--color-text-secondary)" }}>No users yet</div>
              <div className="text-xs mt-1" style={{ color: "var(--color-text-tertiary)" }}>Create the first user for this tenant.</div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="kayas-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Created</th>
                    <th style={{ textAlign: "right" }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="font-medium" style={{ color: "var(--color-text-primary)" }}>
                        {u.name} {u.surname}
                      </td>
                      <td style={{ color: "var(--color-text-secondary)" }}>
                        {u.email}
                      </td>
                      <td style={{ color: "var(--color-text-tertiary)" }}>
                        {formatDate(u.createdAt)}
                      </td>
                      <td>
                        <div className="flex justify-end">
                          <Button
                            variant="secondary"
                            onClick={() => openRoles(u)}
                            disabled={actionLoading}
                          >
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                              <path d="M1 10l2.5-2.5M7 2l3 3-5.5 5.5L1 10l.5-3.5L7 2z" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                            Assign Roles
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {users.length > 0 && (
            <div className="px-3">
              <Pagination
                currentPage={paged?.page ?? page}
                totalPages={paged?.totalPages ?? 1}
                totalCount={totalCount}
                pageSize={paged?.pageSize ?? pageSize}
                onPageChange={(p) => setPage(p)}
                onPageSizeChange={(s) => {
                  setPageSize(s);
                  setPage(1);
                }}
              />
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <CreateUserModal
        isOpen={createOpen}
        onClose={() => setCreateOpen(false)}
        tenantId={tenantId}
        loading={createMutation.isPending}
        onSubmit={async (payload) => {
          await createMutation.mutateAsync(payload);
        }}
      />

      <AssignRolesModal
        isOpen={rolesOpen}
        onClose={() => setRolesOpen(false)}
        tenantId={tenantId}
        userId={selectedUser?.id ?? ""}
        userEmail={selectedUser?.email ?? ""}
      />
    </div>
  );
}