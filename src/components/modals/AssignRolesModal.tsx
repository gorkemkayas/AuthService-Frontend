import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import toast from "react-hot-toast";

import Modal from "../common/Modal";
import Button from "../common/Button";

import { getRolesApi, getUserRolesApi } from "../../services/rolesService";
import { assignUserRolesApi } from "../../services/usersService";
import { getErrorMessage } from "../../utils/errors";

export default function AssignRolesModal({
  isOpen,
  onClose,
  tenantId,
  userId,
  userEmail,
}: {
  isOpen: boolean;
  onClose: () => void;
  tenantId: number;
  userId: string;
  userEmail: string;
}) {
  const rolesQuery = useQuery({
    queryKey: ["roles"],
    queryFn: getRolesApi,
    enabled: isOpen,
    retry: 1,
  });

  const userRolesQuery = useQuery({
    queryKey: ["userRoles", tenantId, userId],
    queryFn: () => getUserRolesApi(tenantId, userId),
    enabled: isOpen && !!userId,
    retry: 1,
  });

  const allRoles = rolesQuery.data?.data ?? [];
  const userRoles = userRolesQuery.data?.data ?? [];

  const [selected, setSelected] = useState<Record<string, boolean>>({});

  const ready = useMemo(() => {
    return (
      isOpen &&
      !!userId &&
      !rolesQuery.isLoading &&
      !userRolesQuery.isLoading &&
      !rolesQuery.isError &&
      !userRolesQuery.isError
    );
  }, [isOpen, userId, rolesQuery.isLoading, userRolesQuery.isLoading, rolesQuery.isError, userRolesQuery.isError]);

  useEffect(() => {
    if (!ready) return;

    const map: Record<string, boolean> = {};
for (const role of allRoles) {
  map[role.name] = userRoles.includes(role.name);
}
    setSelected(map);
  }, [ready, allRoles, userRoles]);

  const selectedRoles = useMemo(
    () => Object.entries(selected).filter(([, v]) => v).map(([k]) => k),
    [selected]
  );

  const mutation = useMutation({
    mutationFn: (roles: string[]) => assignUserRolesApi(tenantId, userId, roles),
    onSuccess: (res) => {
      if (!res.success) toast.error(res.message || "Role update failed");
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const toggle = async (role: string) => {
    if (!ready) return;

    const prev = selected;
    const current = selected[role] ?? false;

    const next = { ...selected, [role]: !current };
    setSelected(next);

    const nextRoles = Object.entries(next)
      .filter(([, v]) => v)
      .map(([k]) => k);

    try {
      const res = await mutation.mutateAsync(nextRoles);
      if (!res.success) setSelected(prev);
    } catch {
      setSelected(prev);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assign Roles" size="sm">
      <div className="space-y-4">
        <div className="text-sm text-slate-600">
          User: <b>{userEmail || "(unknown)"}</b>
        </div>

        {!userId ? (
          <div className="text-sm text-slate-600">User not selected.</div>
        ) : rolesQuery.isError ? (
          <div className="text-sm text-red-600">
            Roles load failed: {getErrorMessage(rolesQuery.error)}
          </div>
        ) : userRolesQuery.isError ? (
          <div className="text-sm text-red-600">
            User roles load failed: {getErrorMessage(userRolesQuery.error)}
          </div>
        ) : !ready ? (
          <div className="text-sm text-slate-600">Loading…</div>
        ) : allRoles.length === 0 ? (
          <div className="text-sm text-slate-600">No roles found.</div>
        ) : (
          <>
            <div className="space-y-2">
             {allRoles.map((role) => (
  <label key={role.id} className="flex items-center gap-2 text-sm">
    <input
      type="checkbox"
      className="h-4 w-4"
      checked={selected[role.name] ?? false}
      onChange={() => toggle(role.name)}
      disabled={mutation.isPending}
    />
    <span>{role.name}</span>
  </label>
))}
            </div>

            <div className="text-xs text-slate-500">
              Selected: {selectedRoles.length === 0 ? "None" : selectedRoles.join(", ")}
            </div>
          </>
        )}

        <div className="flex justify-end pt-2">
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Close
          </Button>
        </div>
      </div>
    </Modal>
  );
}
