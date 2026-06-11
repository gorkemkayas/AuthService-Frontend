import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import Modal from "../common/Modal";
import Button from "../common/Button";
import type { CreateTenantRequest } from "../../types";

const schema = z.object({
  name: z.string().min(1, "Required"),
});

type FormValues = z.infer<typeof schema>;

export default function CreateTenantModal({
  isOpen,
  onClose,
  onSubmit,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: CreateTenantRequest) => Promise<void> | void;
  loading?: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "" },
  });

  const close = () => {
    reset();
    onClose();
  };

  const submit = async (values: FormValues) => {
    await onSubmit(values);
    close();
  };

  return (
    <Modal isOpen={isOpen} onClose={close} title="Create Tenant" size="md">
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <div>
          <label className="kayas-label">
            Tenant Name <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          <input
            className={`kayas-input${errors.name ? " error" : ""}`}
            placeholder="e.g. Acme Corp"
            {...register("name")}
          />
          {errors.name && (
            <p className="text-xs mt-1.5" style={{ color: "var(--color-danger)" }}>
              {errors.name.message}
            </p>
          )}
        </div>
        <div
          className="flex justify-end gap-2 pt-2"
          style={{ borderTop: "1px solid var(--color-border)", paddingTop: 16 }}
        >
          <Button type="button" variant="secondary" onClick={close} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create Tenant
          </Button>
        </div>
      </form>
    </Modal>
  );
}
