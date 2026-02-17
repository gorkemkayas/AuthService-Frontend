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
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Name <span className="text-red-500">*</span>
            </label>
            <input
              className={`mt-1 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-500 ${
                errors.name ? "border-red-400" : "border-slate-300"
              }`}
              {...register("name")}
            />
            {errors.name && <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Surname <span className="text-red-500">*</span>
            </label>
            <input
              className={`mt-1 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-500 ${
                errors.surname ? "border-red-400" : "border-slate-300"
              }`}
              {...register("surname")}
            />
            {errors.surname && <p className="text-sm text-red-600 mt-1">{errors.surname.message}</p>}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Email <span className="text-red-500">*</span>
          </label>
          <input
            className={`mt-1 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-500 ${
              errors.email ? "border-red-400" : "border-slate-300"
            }`}
            {...register("email")}
          />
          {errors.email && <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
            Password <span className="text-red-500">*</span>
          </label>
          <input
            type="password"
            className={`mt-1 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-500 ${
              errors.password ? "border-red-400" : "border-slate-300"
            }`}
            {...register("password")}
          />
          {errors.password && (
            <p className="text-sm text-red-600 mt-1">{errors.password.message}</p>
          )}
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="secondary" onClick={close} disabled={loading}>
            Cancel
          </Button>
          <Button type="submit" loading={loading}>
            Create
          </Button>
        </div>
      </form>
    </Modal>
  );
}
