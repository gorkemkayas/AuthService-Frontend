import { NavLink } from "react-router-dom";
import { routes } from "../../utils/routes";

const linkBase =
  "flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-medium transition";
const linkInactive = "text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800";
const linkActive = "bg-blue-600 text-white dark:bg-blue-500";

export default function Sidebar() {
  return (
    <aside className="w-64 hidden md:flex flex-col bg-white border-r border-slate-200 dark:bg-slate-900 dark:border-slate-800">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <div className="text-lg font-semibold">AuthService</div>
        <div className="text-xs text-slate-500 dark:text-slate-400">Admin Panel</div>
      </div>

      <nav className="p-3 space-y-1">
        <NavLink
          to={routes.dashboard}
          end
          className={({ isActive }) =>
            `${linkBase} ${isActive ? linkActive : linkInactive}`
          }
        >
          Dashboard
        </NavLink>

        <NavLink
          to={routes.tenants}
          className={({ isActive }) =>
            `${linkBase} ${isActive ? linkActive : linkInactive}`
          }
        >
          Tenants
        </NavLink>
      </nav>

      <div className="mt-auto p-4 text-xs text-slate-500 dark:text-slate-400">
        © {new Date().getFullYear()} kayas.dev
      </div>
    </aside>
  );
}
