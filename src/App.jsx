import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import SignInPage from "./pages/SigninPage";
import Dashboard from "./pages/Dashboard";
import { logout } from "./services/authService";
import Sidebar from "./components/Sidebar";
import SuppliersPage from "./pages/SuppliersPage";
import "./App.css";
import CustomersPage from "./pages/CustomersPage";
import CategoriesPage from "./pages/CategoriesPage";
import InventoryPage from "./pages/InventoryPage";
import StaffPage from "./pages/StaffPage";
import InvoicesPage from "./pages/InvoicesPage";
import CreateInvoicePage from "./pages/CreateInvoicePage";
import InvoiceDetailsPage from "./pages/InvoiceDetailsPage";
import "./styles/DarkMode.css";
function App() {
  function getUserFromToken() {
    const token = localStorage.getItem("token");

    if (!token) return null;

    return JSON.parse(atob(token.split(".")[1]));
  }

  const [user, setUser] = useState(getUserFromToken());

  function handleLogout() {
    logout();
    setUser(null);
  }

  useEffect(() => {
  const savedTheme = localStorage.getItem("theme") || "light";
  document.documentElement.setAttribute("data-theme", savedTheme);
}, []);

  return (
    <div className={user ? "dashboard-layout" : "auth-layout"}>
      {user && <Sidebar user={user} handleLogout={handleLogout} />}

      <div className={user ? "dashboard-content" : "auth-content"}>
        <Routes>
          <Route
            path="/"
            element={<Navigate to={user ? "/dashboard" : "/sign-in"} replace />}
          />

          <Route
            path="/sign-in"
            element={
              user ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <SignInPage setUser={setUser} />
              )
            }
          />

          <Route
            path="/dashboard"
            element={
              user ? (
                <Dashboard user={user} />
              ) : (
                <Navigate to="/sign-in" replace />
              )
            }
          />

          <Route
            path="/dashboard/customers"
            element={
              user ? (
                <CustomersPage user={user} />
              ) : (
                <Navigate to="/sign-in" replace />
              )
            }
          />

          <Route
            path="/dashboard/suppliers"
            element={
              user ? (
                <SuppliersPage user={user} />
              ) : (
                <Navigate to="/sign-in" replace />
              )
            }
          />

          <Route
            path="/dashboard/categories"
            element={
              user ? (
                <CategoriesPage user={user} />
              ) : (
                <Navigate to="/sign-in" replace />
              )
            }
          />

          <Route
            path="/dashboard/inventory"
            element={
              user ? (
                <InventoryPage user={user} />
              ) : (
                <Navigate to="/sign-in" replace />
              )
            }
          />

          <Route
            path="/dashboard/staff"
            element={
              user?.role === "admin" ? (
                <StaffPage user={user} />
              ) : (
                <Navigate to={user ? "/dashboard" : "/sign-in"} replace />
              )
            }
          />

          <Route
            path="/dashboard/invoices"
            element={
              user ? (
                <InvoicesPage user={user} />
              ) : (
                <Navigate to="/sign-in" replace />
              )
            }
          />

          <Route
            path="/dashboard/invoices/new"
            element={
              user ? (
                <CreateInvoicePage user={user} />
              ) : (
                <Navigate to="/sign-in" replace />
              )
            }
          />

          <Route
            path="/dashboard/invoices/:id"
            element={
              user ? (
                <InvoiceDetailsPage user={user} />
              ) : (
                <Navigate to="/sign-in" replace />
              )
            }
          />

          <Route
            path="*"
            element={<Navigate to={user ? "/dashboard" : "/sign-in"} replace />}
          />
        </Routes>
      </div>
    </div>
  );
}

export default App;
