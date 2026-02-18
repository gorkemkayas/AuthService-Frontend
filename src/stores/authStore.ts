import { create } from "zustand";
import axios from "axios";
import { jwtDecode } from "jwt-decode";

export type AppRole = "SuperAdmin" | "TenantAdmin" | string;

export interface AuthUser {
  userId: string;
  email: string;
  roles: AppRole[];
  tenantId?: number;
}

interface JwtPayload {
  sub: string;
  email: string;
  exp: number;

  tenantId?: string | number;

  // custom alanlar bazen string bazen array olabilir
  role?: AppRole | AppRole[];
  roles?: AppRole | AppRole[];

  // ASP.NET Identity standart role claim (string veya array olabilir)
  "http://schemas.microsoft.com/ws/2008/06/identity/claims/role"?:
    | AppRole
    | AppRole[];
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isHydrating: boolean;

  login: (token: string, refreshToken?: string) => void;
  logoutLocal: () => void;

  // yardımcılar
  refreshFromStorage: () => Promise<void>;
  hasRole: (roles: AppRole[]) => boolean;
}

let isInitialRefreshInFlight = false;
let initialRefreshPromise: Promise<void> | null = null;

function safeParseTenantId(value: unknown): number | undefined {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const n = Number(value);
    return Number.isFinite(n) ? n : undefined;
  }
  return undefined;
}

function normalizeRoles(decoded: JwtPayload): AppRole[] {
  const claimUri =
    "http://schemas.microsoft.com/ws/2008/06/identity/claims/role";

  const raw = decoded[claimUri] ?? decoded.roles ?? decoded.role;

  if (!raw) return ["tenantUser"];

  if (Array.isArray(raw)) {
    const arr = raw
      .map((x) => (typeof x === "string" ? x.trim() : ""))
      .filter(Boolean);

    return arr.length ? arr : ["tenantUser"];
  }

  if (typeof raw === "string") {
    const r = raw.trim();
    return r ? [r] : ["tenantUser"];
  }

  return ["tenantUser"];
}

export const useAuthStore = create<AuthState>()((set, get) => ({
  user: null,
  token: null,
  isAuthenticated: false,
  isHydrating: true,

  login: (token) => {
    const decoded = jwtDecode<JwtPayload>(token);

    const user: AuthUser = {
      userId: decoded.sub,
      email: decoded.email,
      roles: normalizeRoles(decoded),
      tenantId: safeParseTenantId(decoded.tenantId),
    };

    set({ user, token, isAuthenticated: true, isHydrating: false });
  },

  logoutLocal: () => {
    set({ user: null, token: null, isAuthenticated: false, isHydrating: false });
  },

  refreshFromStorage: async () => {
    if (isInitialRefreshInFlight && initialRefreshPromise) {
      return initialRefreshPromise;
    }

    isInitialRefreshInFlight = true;
    set({ isHydrating: true });

    const run = async () => {
      try {
        const baseUrl = import.meta.env.VITE_API_BASE_URL;
        const refreshResponse = await axios.post(
          `${baseUrl}/Auth/refresh`,
          {},
          { withCredentials: true }
        );

        const refreshData = (refreshResponse.data as any)?.data;
        const accessToken = refreshData?.accessToken ?? refreshData?.token;

        if (!accessToken) {
          throw new Error("Refresh response is missing access token");
        }

        get().login(accessToken);
      } catch {
        get().logoutLocal();
      } finally {
        isInitialRefreshInFlight = false;
      }
    };

    initialRefreshPromise = run();
    return initialRefreshPromise;
  },

  hasRole: (roles) => {
    const u = get().user;
    if (!u) return false;
    return u.roles.some((r) => roles.includes(r));
  },
}));
