import { useState, useEffect } from "react";
import { NavLink } from "react-router";
import {
  LayoutDashboard,
  Layers,
  Package,
  ReceiptText,
  Users,
  Truck,
  ShieldCheck,
  LogOut,
  ChevronDown,
  Sun,
  Moon,
} from "lucide-react";

import Logo from "../assets/images/Makhzan-erp.png";
import "../styles/Sidebar.css";

function Sidebar({ user, handleLogout }) {
  const [profileOpen, setProfileOpen] = useState(false);

  const [theme, setTheme] = useState(localStorage.getItem("theme") || "light");

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
  }, [theme]);

  return (
    <aside className="sidebar">
      <NavLink to="/dashboard" className="sidebar-brand">
        <img src={Logo} alt="Makhzan Logo" className="sidebar-logo" />

        <div className="brand-text">
          <h2>Makhzan</h2>
          <span>Warehouse ERP</span>
        </div>
      </NavLink>

      <nav className="sidebar-navigation">
        <p className="sidebar-label">Workspace</p>

        <NavLink to="/dashboard" end className="sidebar-link">
          <LayoutDashboard size={20} />
          <span>Overview</span>
        </NavLink>

        <NavLink to="/dashboard/categories" className="sidebar-link">
          <Layers size={20} />
          <span>Categories</span>
        </NavLink>

        <NavLink to="/dashboard/inventory" className="sidebar-link">
          <Package size={20} />
          <span>Inventory</span>
        </NavLink>

        <NavLink to="/dashboard/invoices" className="sidebar-link">
          <ReceiptText size={20} />
          <span>Invoices</span>
        </NavLink>

        <NavLink to="/dashboard/customers" className="sidebar-link">
          <Users size={20} />
          <span>Customers</span>
        </NavLink>

        <NavLink to="/dashboard/suppliers" className="sidebar-link">
          <Truck size={20} />
          <span>Suppliers</span>
        </NavLink>

        {user?.role === "admin" && (
          <div className="sidebar-admin">
            <p className="sidebar-label">Administration</p>

            <NavLink to="/dashboard/staff" className="sidebar-link">
              <ShieldCheck size={20} />
              <span>Staff Management</span>
            </NavLink>
          </div>
        )}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-profile-container">
          <button
            type="button"
            className="sidebar-profile-trigger"
            onClick={() => setProfileOpen(!profileOpen)}
            aria-expanded={profileOpen}
          >
            <div className="sidebar-avatar">
              {user?.username?.charAt(0).toUpperCase()}
            </div>

            <div className="sidebar-user">
              <span className="sidebar-username">{user?.username}</span>

              <span className="sidebar-role">
                {user?.role === "admin" ? "Administrator" : "Staff"}
              </span>
            </div>

            <ChevronDown
              size={17}
              className={`sidebar-profile-chevron ${
                profileOpen ? "expanded" : ""
              }`}
            />
          </button>

          {profileOpen && (
            <div className="sidebar-profile-settings">
              <div className="sidebar-appearance">
                <span>Appearance</span>

                <div className="sidebar-theme-selector">
                  <button
                    type="button"
                    className={`sidebar-theme-option ${
                      theme === "light" ? "selected" : ""
                    }`}
                    onClick={() => setTheme("light")}
                    title="Light mode"
                    aria-label="Light mode"
                    aria-pressed={theme === "light"}
                  >
                    <Sun size={17} />
                  </button>

                  <button
                    type="button"
                    className={`sidebar-theme-option ${
                      theme === "dark" ? "selected" : ""
                    }`}
                    onClick={() => setTheme("dark")}
                    title="Dark mode"
                    aria-label="Dark mode"
                    aria-pressed={theme === "dark"}
                  >
                    <Moon size={17} />
                  </button>
                </div>
              </div>

              <button
                type="button"
                className="sidebar-profile-logout"
                onClick={handleLogout}
              >
                <LogOut size={18} />
                <span>Sign out</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}

export default Sidebar;