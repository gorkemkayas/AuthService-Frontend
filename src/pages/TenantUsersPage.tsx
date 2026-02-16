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

  const totalPages = paged?.totalPages ?? 1;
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

  const title = useMemo(() => `Tenant Users (Tenant #${tenantId})`, [tenantId]);

  return (
    <div className="space-y-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">{title}</h1>
          <p className="text-slate-600 mt-1">Manage users and roles for this tenant.</p>
        </div>

        <div className="flex items-center gap-2">
          <Link to={routes.tenants} className="text-sm text-blue-700 hover:underline">
            ← Back to Tenants
          </Link>
          <Button onClick={() => setCreateOpen(true)} disabled={actionLoading}>
            Create User
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow border border-slate-100">
        <div className="p-5 space-y-4">
          {/* Table */}
          {isLoading ? (
            <div className="text-slate-600 text-sm">Loading users…</div>
          ) : users.length === 0 ? (
            <div className="text-slate-600 text-sm">No users found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-slate-500">
                    <th className="py-2">Name</th>
                    <th className="py-2">Email</th>
                    <th className="py-2">Created</th>
                    <th className="py-2 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u.id} className="border-t border-slate-100">
                      <td className="py-2 font-medium text-slate-800">
                        {u.name} {u.surname}
                      </td>
                      <td className="py-2 text-slate-700">{u.email}</td>
                      <td className="py-2 text-slate-600">{formatDate(u.createdAt)}</td>
                      <td className="py-2">
                        <div className="flex justify-end">
                          <Button
                            variant="secondary"
                            onClick={() => openRoles(u)}
                            disabled={actionLoading}
                          >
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
        userEmail={selectedUser?.email ?? ""}
        initialRoles={[]}
        loading={assignRolesMutation.isPending}
        onSave={async (roles) => {
          if (!selectedUser) return;
          await assignRolesMutation.mutateAsync({ userId: selectedUser.id, roles });
        }}
      />
    </div>
  );
}