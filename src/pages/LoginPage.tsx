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
    defaultValues: { email: "", password: "" },
  });

  const { mutateAsync, isPending } = useMutation({ mutationFn: loginApi });

  const onSubmit = async (values: LoginFormValues) => {
    try {
      const res = await mutateAsync(values);
      if (!res.success) {
        toast.error(res.message || "Login failed.");
        return;
      }
      const { token, refreshToken } = res.data;
      authLogin(token, refreshToken);
      toast.success("Welcome back!");
      navigate(fromPath, { replace: true });
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  const loading = isPending || isSubmitting;

  return (
    <div className="login-bg">
      <div
        className="w-full animate-fade-in"
        style={{ maxWidth: 400, padding: "0 16px" }}
      >
        {/* Brand header */}
        <div className="text-center mb-8">
          <div
            className="inline-flex items-center justify-center w-11 h-11 rounded-xl mb-4"
            style={{ background: "#0a0a0a" }}
          >
            <span style={{ color: "#fff", fontSize: 18, fontWeight: 700 }}>K</span>
          </div>
          <h1
            className="text-[22px] font-bold tracking-tight"
            style={{ color: "var(--color-text-primary)", letterSpacing: "-0.02em" }}
          >
            KAYAS Admin
          </h1>
          <p
            className="mt-1.5 text-sm"
            style={{ color: "var(--color-text-tertiary)" }}
          >
            Sign in to your management panel
          </p>
        </div>

        {/* Card */}
        <div
          className="kayas-card"
          style={{ padding: "28px 28px 24px" }}
        >
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {/* Email */}
            <div>
              <label className="kayas-label">
                Email address
              </label>
              <input
                type="email"
                placeholder="default@kayas.dev"
                className={`kayas-input${errors.email ? " error" : ""}`}
                {...register("email")}
              />
              {errors.email && (
                <p className="text-xs mt-1.5" style={{ color: "var(--color-danger)" }}>
                  {errors.email.message}
                </p>
              )}
            </div>

            {/* Password */}
            <div>
              <label className="kayas-label">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••"
                className={`kayas-input${errors.password ? " error" : ""}`}
                {...register("password")}
              />
              {errors.password && (
                <p className="text-xs mt-1.5" style={{ color: "var(--color-danger)" }}>
                  {errors.password.message}
                </p>
              )}
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="kayas-btn kayas-btn-primary w-full mt-2"
              style={{ padding: "10px 14px", fontSize: 14 }}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                  </svg>
                  Signing in…
                </span>
              ) : (
                "Sign in"
              )}
            </button>
          </form>
        </div>

        {/* Test credentials */}
        <div
          className="mt-4 rounded-xl p-4"
          style={{
            background: "rgb(0 0 0 / 0.03)",
            border: "1px solid var(--color-border)",
          }}
        >
          <div
            className="flex items-center gap-1.5 mb-2"
          >
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ color: "var(--color-text-tertiary)" }}>
              <circle cx="6" cy="6" r="5" stroke="currentColor" strokeWidth="1.2"/>
              <path d="M6 5.5v3M6 4h.01" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
            </svg>
            <span className="text-xs font-medium" style={{ color: "var(--color-text-tertiary)" }}>
              Test credentials
            </span>
          </div>
          <div className="text-xs space-y-1" style={{ color: "var(--color-text-secondary)" }}>
            <div>
              <span style={{ color: "var(--color-text-tertiary)" }}>Email: </span>
              <code style={{ fontFamily: "monospace", background: "rgb(0 0 0 / 0.05)", padding: "1px 5px", borderRadius: 4 }}>
                default@kayas.dev
              </code>
            </div>
            <div>
              <span style={{ color: "var(--color-text-tertiary)" }}>Password: </span>
              <code style={{ fontFamily: "monospace", background: "rgb(0 0 0 / 0.05)", padding: "1px 5px", borderRadius: 4 }}>
                ChangeMe!12345
              </code>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
