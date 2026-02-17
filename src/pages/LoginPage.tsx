import { useMemo } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import toast from "react-hot-toast";

import { routes } from "../utils/routes";
import { useAuthStore } from "../stores/authStore";
import { loginApi } from "../services/authService";
import { getErrorMessage } from "../utils/errors";

const loginSchema = z.object({
  email: z.string().email("Invalid email"),
  password: z.string().min(5, "Min 5 characters"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const authLogin = useAuthStore((s) => s.login);

  const fromPath = useMemo(() => {
    const state = location.state as any;
    return state?.from ?? routes.dashboard;
  }, [location.state]);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutateAsync, isPending } = useMutation({
    mutationFn: loginApi,
  });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const res = await mutateAsync(values);

      if (!res.success) {
        toast.error(res.message || "Login failed.");
        return;
      }

      const { token, refreshToken } = res.data;
      authLogin(token, refreshToken);

      toast.success("Login successful.");
      navigate(fromPath, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const loading = isPending || isSubmitting;

  return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl shadow p-6 dark:bg-slate-900">
        <div className="mb-6">
          <h1 className="text-2xl font-semibold">Login</h1>
          <p className="text-slate-600 dark:text-slate-300 mt-1">
            Sign in to manage tenants and users.
          </p>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          {/* Email */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Email <span className="text-red-500">*</span>
            </label>
            <input
              type="email"
              placeholder="default@kayas.dev"
              className={`mt-1 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-500 ${
                errors.email ? "border-red-400" : "border-slate-300"
              }`}
              {...register("email")}
            />
            {errors.email && (
              <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Password <span className="text-red-500">*</span>
            </label>
            <input
              type="password"
              placeholder="•••••"
              className={`mt-1 w-full rounded-xl border px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500 dark:bg-slate-900 dark:text-slate-100 dark:border-slate-700 dark:placeholder-slate-500 ${
                errors.password ? "border-red-400" : "border-slate-300"
              }`}
              {...register("password")}
            />
            {errors.password && (
              <p className="text-sm text-red-600 mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full rounded-xl px-4 py-2 font-medium text-white transition ${
              loading ? "bg-slate-400" : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {loading ? "Signing in..." : "Login"}
          </button>

          {/* Test creds helper */}
          <div className="text-xs text-slate-500 bg-slate-50 border border-slate-200 rounded-xl p-3 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-300">
            <div className="font-medium text-slate-700 dark:text-slate-200 mb-1">Test</div>
            <div>
              Email: <span className="font-mono">default@kayas.dev</span>
            </div>
            <div>
              Password: <span className="font-mono">Admin123!</span> (backend seed)
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
