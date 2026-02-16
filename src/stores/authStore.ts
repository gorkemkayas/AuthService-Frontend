import { create } from "zustand";
import { persist } from "zustand/middleware";
import { jwtDecode } from "jwt-decode";

export type AppRole = "SuperAdmin" | "TenantAdmin" | string;

export interface AuthUser {
  userId: string;
  email: string;
  role: AppRole;
  tenantId?: number;
}

interface JwtPayload {
  sub: string;
  email: string;
  exp: number;

  tenantId?: string | number;

  // bazen backend bunu koyuyor (şu an sende tenantUser geliyor)
  role?: AppRole;

  // ASP.NET Identity standart role claim (asıl doğru olan bu)
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"?: AppRole;
}


interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;

  login: (token: string, refreshToken: string) => void;
  logoutLocal: () => void;

  // yardımcılar
  hydrateFromStorage: () => void;
  hasRole: (roles: AppRole[]) => boolean;
}

function safeParseTenantId(value: unknown): number | undefined {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}
function resolveRole(decoded: JwtPayload): AppRole {
  return (
    decoded["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ??
    decoded.role ??
    "tenantUser"
  );
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: (token, refreshToken) => {
        const decoded = jwtDecode<JwtPayload>(token);

        const user: AuthUser = {
          userId: decoded.sub,
          email: decoded.email,
          role: resolveRole(decoded),
          tenantId: safeParseTenantId(decoded.tenantId),
        };

        set({ user, token, isAuthenticated: true });

        localStorage.setItem("accessToken", token);
        localStorage.setItem("refreshToken", refreshToken);
      },

      logoutLocal: () => {
        set({ user: null, token: null, isAuthenticated: false });
        localStorage.removeItem("accessToken");
        localStorage.removeItem("refreshToken");
      },

      hydrateFromStorage: () => {
        const token = localStorage.getItem("accessToken");
        if (!token) {
          set({ user: null, token: null, isAuthenticated: false });
          return;
        }

        try {
          const decoded = jwtDecode<JwtPayload>(token);

          // Token expire olduysa temizle
          const now = Math.floor(Date.now() / 1000);
          if (decoded.exp && decoded.exp < now) {
            get().logoutLocal();
            return;
          }

          set({
            user: {
              userId: decoded.sub,
              email: decoded.email,
              role: resolveRole(decoded),
              tenantId: safeParseTenantId(decoded.tenantId),
            },
            token,
            isAuthenticated: true,
          });
        } catch {
          get().logoutLocal();
        }
      },

      hasRole: (roles) => {
        const u = get().user;
        if (!u) return false;
        return roles.includes(u.role);
      },
    }),
    { name: "auth-storage" }
  )
);
