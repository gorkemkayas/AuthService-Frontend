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

  const ready = useMemo(
    () =>
      isOpen &&
      !!userId &&
      !rolesQuery.isLoading &&
      !userRolesQuery.isLoading &&
      !rolesQuery.isError &&
      !userRolesQuery.isError,
    [isOpen, userId, rolesQuery.isLoading, userRolesQuery.isLoading, rolesQuery.isError, userRolesQuery.isError]
  );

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
        {/* User info */}
        <div
          className="flex items-center gap-2.5 rounded-lg p-3"
          style={{ background: "var(--color-surface-subtle)", border: "1px solid var(--color-border)" }}
        >
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
            style={{ background: "#0a0a0a", color: "#fff" }}
          >
            {userEmail ? userEmail.slice(0, 2).toUpperCase() : "??"}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-medium truncate" style={{ color: "var(--color-text-primary)" }}>
              {userEmail || "(unknown)"}
            </div>
            <div className="text-[11px]" style={{ color: "var(--color-text-tertiary)" }}>
              {selectedRoles.length === 0 ? "No roles assigned" : selectedRoles.join(", ")}
            </div>
          </div>
        </div>

        {/* Role list */}
        {!userId ? (
          <div className="text-sm" style={{ color: "var(--color-text-tertiary)" }}>
            User not selected.
          </div>
        ) : rolesQuery.isError ? (
          <div className="text-xs rounded-lg p-3" style={{ background: "var(--color-danger-bg)", color: "var(--color-danger)" }}>
            {getErrorMessage(rolesQuery.error)}
          </div>
        ) : userRolesQuery.isError ? (
          <div className="text-xs rounded-lg p-3" style={{ background: "var(--color-danger-bg)", color: "var(--color-danger)" }}>
            {getErrorMessage(userRolesQuery.error)}
          </div>
        ) : !ready ? (
          <div className="text-sm" style={{ color: "var(--color-text-tertiary)" }}>
            Loading roles…
          </div>
        ) : allRoles.length === 0 ? (
          <div className="text-sm" style={{ color: "var(--color-text-tertiary)" }}>
            No roles found.
          </div>
        ) : (
          <div className="space-y-1.5">
            {allRoles.map((role) => (
              <label
                key={role.id}
                className="flex items-center gap-3 rounded-lg px-3 py-2.5 cursor-pointer transition-colors"
                style={{
                  border: `1px solid ${selected[role.name] ? "#0a0a0a" : "var(--color-border)"}`,
                  background: selected[role.name] ? "rgb(10 10 10 / 0.04)" : "var(--color-surface)",
                }}
              >
                <div
                  className="w-4 h-4 rounded flex items-center justify-center flex-shrink-0 transition-all"
                  style={{
                    background: selected[role.name] ? "#0a0a0a" : "transparent",
                    border: `1.5px solid ${selected[role.name] ? "#0a0a0a" : "var(--color-border-strong)"}`,
                  }}
                >
                  {selected[role.name] && (
                    <svg width="9" height="9" viewBox="0 0 9 9" fill="none">
                      <path d="M1.5 4.5l2 2 4-4" stroke="white" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                  )}
                </div>
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={selected[role.name] ?? false}
                  onChange={() => toggle(role.name)}
                  disabled={mutation.isPending}
                />
                <span className="text-sm font-medium" style={{ color: "var(--color-text-primary)" }}>
                  {role.name}
                </span>
                {mutation.isPending && (
                  <svg className="animate-spin w-3.5 h-3.5 ml-auto" fill="none" viewBox="0 0 24 24" style={{ color: "var(--color-text-tertiary)" }}>
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                )}
              </label>
            ))}
          </div>
        )}

        <div
          className="flex justify-end pt-2"
          style={{ borderTop: "1px solid var(--color-border)", paddingTop: 12 }}
        >
          <Button variant="secondary" onClick={onClose} disabled={mutation.isPending}>
            Done
          </Button>
        </div>
      </div>
    </Modal>
  );
}
