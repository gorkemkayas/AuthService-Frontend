import { useEffect, useState } from "react";

import Modal from "../common/Modal";
import Button from "../common/Button";

const ROLES = ["SuperAdmin", "TenantAdmin"] as const;

export default function AssignRolesModal({
  isOpen,
  onClose,
  userEmail,
  initialRoles,
  onSave,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  userEmail: string;
  initialRoles?: string[];
  onSave: (roles: string[]) => Promise<void> | void;
  loading?: boolean;
}) {
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  useEffect(() => {
    const map: Record<string, boolean> = {};
    ROLES.forEach((r) => (map[r] = initialRoles?.includes(r) ?? false));
    setSelected(map);
  }, [initialRoles, isOpen]);

  const toggle = (role: string) => {
    setSelected((prev) => ({ ...prev, [role]: !prev[role] }));
  };

  const save = async () => {
    const roles = Object.entries(selected)
      .filter(([, v]) => v)
      .map(([k]) => k);
    await onSave(roles);
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Assign Roles" size="sm">
      <div className="space-y-4">
        <div className="text-sm text-slate-600">
          User: <b>{userEmail}</b>
        </div>

        <div className="space-y-2">
          {ROLES.map((r) => (
            <label key={r} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={!!selected[r]}
                onChange={() => toggle(r)}
              />
              <span>{r}</span>
            </label>
          ))}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={onClose} disabled={loading}>
            Cancel
          </Button>
          <Button type="button" onClick={save} loading={loading}>
            Save
          </Button>
        </div>
      </div>
    </Modal>
  );
}