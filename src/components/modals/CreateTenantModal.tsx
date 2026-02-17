import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";

import Modal from "../common/Modal";
import Button from "../common/Button";
import type { CreateTenantRequest } from "../../types";

const schema = z.object({
  name: z.string().min(1, "Required"),
  domain: z.string().min(1, "Required"),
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
    defaultValues: { name: "", domain: "" },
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
            Domain <span className="text-red-500">*</span>
          </label>
          <input
            placeholder="default.kayas.dev"
            className={`mt-1 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-500 ${
              errors.domain ? "border-red-400" : "border-slate-300"
            }`}
            {...register("domain")}
          />
          {errors.domain && <p className="text-sm text-red-600 mt-1">{errors.domain.message}</p>}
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
