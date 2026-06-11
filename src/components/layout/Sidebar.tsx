import { NavLink } from "react-router-dom";
import { routes } from "../../utils/routes";

const navItems = [
  {
    to: routes.dashboard,
    label: "Dashboard",
    end: true,
    icon: (
      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
        <rect x="1" y="1" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="8.5" y="1" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="1" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
        <rect x="8.5" y="8.5" width="5.5" height="5.5" rx="1.5" stroke="currentColor" strokeWidth="1.3"/>
      </svg>
    ),
  },
  {
    to: routes.tenants,
    label: "Tenants",
    end: false,
    icon: (
      <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
        <path d="M2 13V6.5L7.5 2l5.5 4.5V13" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"/>
        <rect x="5.5" y="9" width="4" height="4" rx="0.5" stroke="currentColor" strokeWidth="1.3"/>
      </svg>
    ),
  },
];

export default function Sidebar() {
  return (
    <aside
      className="kayas-sidebar hidden md:flex"
      style={{ minHeight: "100vh" }}
    >
      {/* Logo */}
      <div className="px-5 py-5" style={{ borderBottom: "1px solid rgb(255 255 255 / 0.08)" }}>
        <div className="flex items-center gap-2.5">
          {/* K logo mark */}
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
            style={{ background: "rgb(255 255 255 / 0.12)", border: "1px solid rgb(255 255 255 / 0.15)" }}
          >
            <span style={{ color: "#ffffff", fontSize: "13px", fontWeight: 700, lineHeight: 1 }}>K</span>
          </div>
          <div>
            <div style={{ color: "#ffffff", fontSize: "13px", fontWeight: 600, letterSpacing: "-0.01em" }}>
              KAYAS
            </div>
            <div style={{ color: "#525252", fontSize: "10px", fontWeight: 400, letterSpacing: "0.04em" }}>
              Admin Panel
            </div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-3 flex-1 space-y-0.5">
        <div
          style={{ color: "#3f3f46", fontSize: "10px", fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase", padding: "8px 12px 4px" }}
        >
          Navigation
        </div>
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `kayas-nav-link${isActive ? " active" : ""}`
            }
          >
            {item.icon}
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div
        className="px-5 py-4"
        style={{ borderTop: "1px solid rgb(255 255 255 / 0.08)" }}
      >
        <div style={{ color: "#3f3f46", fontSize: "11px" }}>
          © {new Date().getFullYear()} kayas.dev
        </div>
      </div>
    </aside>
  );
}
