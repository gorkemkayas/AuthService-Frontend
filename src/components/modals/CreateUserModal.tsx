import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import Modal from "../common/Modal";
import Button from "../common/Button";
import type { CreateUserRequest } from "../../types";

const schema = z.object({
  name: z.string().min(1, "Required"),
  surname: z.string().min(1, "Required"),
  email: z.string().email("Invalid email"),
  password: z.string().min(5, "Min 5 characters"),
});

type FormValues = z.infer<typeof schema>;

export default function CreateUserModal({
  isOpen,
  onClose,
  tenantId,
  onSubmit,
  loading,
}: {
  isOpen: boolean;
  onClose: () => void;
  tenantId: number;
  onSubmit: (payload: CreateUserRequest) => Promise<void> | void;
  loading?: boolean;
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { name: "", surname: "", email: "", password: "" },
  });

  const close = () => {
    reset();
    onClose();
  };

  const submit = async (values: FormValues) => {
    await onSubmit({ ...values, tenantId });
    close();
  };

  return (
    <Modal isOpen={isOpen} onClose={close} title="Create User" size="md">
      <form onSubmit={handleSubmit(submit)} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="kayas-label">
              First Name <span style={{ color: "var(--color-danger)" }}>*</span>
            </label>
            <input
              className={`kayas-input${errors.name ? " error" : ""}`}
              placeholder="John"
              {...register("name")}
            />
            {errors.name && (
              <p className="text-xs mt-1.5" style={{ color: "var(--color-danger)" }}>
                {errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label className="kayas-label">
              Last Name <span style={{ color: "var(--color-danger)" }}>*</span>
            </label>
            <input
              className={`kayas-input${errors.surname ? " error" : ""}`}
              placeholder="Doe"
              {...register("surname")}
            />
            {errors.surname && (
              <p className="text-xs mt-1.5" style={{ color: "var(--color-danger)" }}>
                {errors.surname.message}
              </p>
            )}
          </div>
        </div>

        <div>
          <label className="kayas-label">
            Email <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          <input
            type="email"
            className={`kayas-input${errors.email ? " error" : ""}`}
            placeholder="john@example.com"
            {...register("email")}
          />
          {errors.email && (
            <p className="text-xs mt-1.5" style={{ color: "var(--color-danger)" }}>
              {errors.email.message}
            </p>
          )}
        </div>

        <div>
          <label className="kayas-label">
            Password <span style={{ color: "var(--color-danger)" }}>*</span>
          </label>
          <input
            type="password"
            className={`kayas-input${errors.password ? " error" : ""}`}
            placeholder="Min. 5 characters"
            {...register("password")}
          />
          {errors.password && (
            <p className="text-xs mt-1.5" style={{ color: "var(--color-danger)" }}>
              {errors.password.message}
            </p>
          )}
        </div>

        <div
          className="flex justify-end gap-2"
          style={{ borderTop: "1px solid var(--color-border)", paddingTop: 16 }}
        >
          <Button type="button" variant="secondary" onClick={close} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create User
          </Button>
        </div>
      </form>
    </Modal>
  );
}
