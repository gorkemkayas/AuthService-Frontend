import { useEffect, useState } from "react";
import { Menu } from "@headlessui/react";
import toast from "react-hot-toast";

import { useAuthStore } from "../../stores/authStore";
import { logoutAllApi, logoutApi } from "../../services/authService";
import { getErrorMessage } from "../../utils/errors";
import { useNavigate } from "react-router-dom";
import { routes } from "../../utils/routes";

type Theme = "light" | "dark";
const THEME_KEY = "theme";

function getInitialTheme(): Theme {
  if (typeof window === "undefined") return "light";
  const stored = localStorage.getItem(THEME_KEY);
  if (stored === "light" || stored === "dark") return stored;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export default function Navbar() {
  const user = useAuthStore((s) => s.user);
  const logoutLocal = useAuthStore((s) => s.logoutLocal);
  const navigate = useNavigate();
  const [theme, setTheme] = useState<Theme>(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      logoutLocal();
      navigate(routes.login);
    }
  };

  const handleLogoutAll = async () => {
    try {
      await logoutAllApi();
      toast.success("Logged out from all devices.");
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      logoutLocal();
      navigate(routes.login);
    }
  };

  const initials = user?.email
    ? user.email.slice(0, 2).toUpperCase()
    : "??";

  return (
    <header
      style={{
        height: "var(--navbar-height)",
        background: "var(--color-surface)",
        borderBottom: "1px solid var(--color-border)",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 20px",
        position: "sticky",
        top: 0,
        zIndex: 30,
      }}
    >
      {/* Mobile brand */}
      <div
        className="md:hidden font-semibold text-sm"
        style={{ color: "var(--color-text-primary)", letterSpacing: "-0.01em" }}
      >
        KAYAS
      </div>

      {/* Right section */}
      <div className="ml-auto flex items-center gap-2">
        {/* Breadcrumb path hint - hidden on mobile */}
        <div
          className="hidden md:flex items-center gap-1 mr-2 text-xs"
          style={{ color: "var(--color-text-tertiary)" }}
        >
          <span>kayas.dev</span>
          <span>/</span>
          <span style={{ color: "var(--color-text-secondary)", fontWeight: 500 }}>admin</span>
        </div>

        {/* Theme toggle */}
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
          className="w-8 h-8 rounded-md flex items-center justify-center border transition-all hover:bg-gray-50"
          style={{
            borderColor: "var(--color-border-strong)",
            color: "var(--color-text-secondary)",
          }}
        >
          {theme === "dark" ? (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <circle cx="7" cy="7" r="3" stroke="currentColor" strokeWidth="1.3"/>
              <path d="M7 1v1.5M7 11.5V13M1 7h1.5M11.5 7H13M2.64 2.64l1.06 1.06M10.3 10.3l1.06 1.06M2.64 11.36l1.06-1.06M10.3 3.7l1.06-1.06" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M12 8A5 5 0 116 2a3.5 3.5 0 106 6z" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          )}
        </button>

        {/* User menu */}
        <Menu as="div" className="relative">
          <Menu.Button
            className="flex items-center gap-2.5 rounded-md border px-3 py-1.5 transition-all hover:bg-gray-50"
            style={{ borderColor: "var(--color-border-strong)" }}
          >
            {/* Avatar */}
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-semibold flex-shrink-0"
              style={{ background: "#0a0a0a", color: "#fff" }}
            >
              {initials}
            </div>
            <span className="text-xs font-medium hidden sm:block" style={{ color: "var(--color-text-primary)", maxWidth: 120, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
              {user?.email ?? "User"}
            </span>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none" style={{ color: "var(--color-text-tertiary)", flexShrink: 0 }}>
              <path d="M2 4l3 3 3-3" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </Menu.Button>

          <Menu.Items
            className="absolute right-0 mt-1.5 w-56 rounded-xl overflow-hidden outline-none"
            style={{
              background: "var(--color-surface)",
              border: "1px solid var(--color-border)",
              boxShadow: "0 8px 24px rgb(0 0 0 / 0.10)",
            }}
          >
            {/* User info */}
            <div
              className="px-4 py-3"
              style={{ borderBottom: "1px solid var(--color-border)" }}
            >
              <div className="text-xs font-medium truncate" style={{ color: "var(--color-text-primary)" }}>
                {user?.email ?? "—"}
              </div>
              <div className="text-[11px] mt-0.5" style={{ color: "var(--color-text-tertiary)" }}>
                {user?.roles?.length ? user.roles.join(", ") : "No roles"}
              </div>
            </div>

            <div className="p-1">
              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={handleLogout}
                    className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors"
                    style={{
                      background: active ? "var(--color-surface-subtle)" : "transparent",
                      color: "var(--color-text-primary)",
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <path d="M5 1H2a1 1 0 00-1 1v9a1 1 0 001 1h3M9 9l3-3-3-3M12 6.5H5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
                    </svg>
                    Sign out
                  </button>
                )}
              </Menu.Item>

              <Menu.Item>
                {({ active }) => (
                  <button
                    onClick={handleLogoutAll}
                    className="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors"
                    style={{
                      background: active ? "var(--color-danger-bg)" : "transparent",
                      color: "var(--color-danger)",
                    }}
                  >
                    <svg width="13" height="13" viewBox="0 0 13 13" fill="none">
                      <path d="M6.5 1.5a5 5 0 100 10 5 5 0 000-10zM4.5 6.5h4M6.5 4.5v4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"/>
                    </svg>
                    Sign out all devices
                  </button>
                )}
              </Menu.Item>
            </div>
          </Menu.Items>
        </Menu>
      </div>
    </header>
  );
}
