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
} from "lucide-react";

import Logo from "../assets/images/Makhzan-erp.png";
import "../styles/Sidebar.css";

function Sidebar({ user, handleLogout }) {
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
        <div className="sidebar-avatar">
          {user?.username?.charAt(0).toUpperCase()}
        </div>

        <div className="sidebar-user">
          <span className="sidebar-username">{user?.username}</span>

          <span className="sidebar-role">
            {user?.role === "admin" ? "Administrator" : "Staff"}
          </span>
        </div>

        <button
          className="sidebar-logout"
          onClick={handleLogout}
          title="Sign out"
          aria-label="Sign out"
        >
          <LogOut size={19} />
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
