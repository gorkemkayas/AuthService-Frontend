import { useEffect, useState } from "react";
import { Menu } from "@headlessui/react";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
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
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch (err) {
      // backend fail olsa bile local logout yap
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

  return (
    <header className="h-16 bg-white border-b border-slate-200 dark:bg-slate-900 dark:border-slate-800 flex items-center justify-between px-4 md:px-6">
      <div className="md:hidden font-semibold">AuthService</div>

      <div className="ml-auto flex items-center gap-2">
        <button
          type="button"
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="inline-flex items-center rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
          aria-label="Toggle theme"
          title={theme === "dark" ? "Switch to light" : "Switch to dark"}
        >
          {theme === "dark" ? "☀" : "🌙"}
        </button>

        <Menu as="div" className="relative inline-block text-left">
          <Menu.Button className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-sm dark:bg-slate-900 dark:border-slate-700 dark:hover:bg-slate-800">
            <span className="text-slate-700 dark:text-slate-200">{user?.email ?? "User"}</span>
            <ChevronDownIcon className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          </Menu.Button>

          <Menu.Items className="absolute right-0 mt-2 w-56 origin-top-right rounded-xl bg-white shadow-lg border border-slate-200 focus:outline-none p-1 dark:bg-slate-900 dark:border-slate-700">
            <div className="px-3 py-2 text-xs text-slate-500 dark:text-slate-400">
              Role:{" "}
              <span className="font-medium text-slate-700 dark:text-slate-200">
                {user?.roles?.length ? user.roles.join(", ") : "-"}
              </span>
            </div>

            <Menu.Item>
              {({ active }) => (
                <button
                  onClick={handleLogout}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm ${
                    active ? "bg-slate-100 dark:bg-slate-800" : ""
                  }`}
                >
                  Logout
                </button>
              )}
            </Menu.Item>

            <Menu.Item>
              {({ active }) => (
                <button
                  onClick={handleLogoutAll}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm text-red-600 ${
                    active ? "bg-slate-100 dark:bg-slate-800" : ""
                  }`}
                >
                  Logout All Devices
                </button>
              )}
            </Menu.Item>
          </Menu.Items>
        </Menu>
      </div>
    </header>
  );
}
