import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  CalendarDays,
  Plus,
  UserRoundPlus,
  ReceiptText,
  Package,
  TriangleAlert,
  Users,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { getInventory } from "../services/inventoryService";
import { getInvoices } from "../services/invoiceService";
import { getCustomers } from "../services/customerService";
import "../styles/StaffDashboard.css";

function StaffDashboard({ user }) {
  const navigate = useNavigate();

  const [inventory, setInventory] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function getDashboardData() {
    try {
      setLoading(true);
      setError("");

      const inventoryData = await getInventory();
      const invoicesData = await getInvoices();
      const customersData = await getCustomers();

      if (typeof inventoryData === "string") {
        setError(inventoryData);
        return;
      }

      if (typeof invoicesData === "string") {
        setError(invoicesData);
        return;
      }

      if (typeof customersData === "string") {
        setError(customersData);
        return;
      }

      setInventory(inventoryData);
      setInvoices(invoicesData);
      setCustomers(customersData);
    } catch (err) {
      setError("Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    getDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="staff-dashboard-state">
        <LoaderCircle size={36} className="staff-loading-spinner" />
        <h3>Loading dashboard</h3>
        <p>Fetching your warehouse information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="staff-dashboard-state staff-error-state">
        <AlertCircle size={38} />
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>

        <button
          type="button"
          className="staff-btn-primary"
          onClick={getDashboardData}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  const today = new Date().toDateString();

  const formattedDate = new Date().toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  let todayInvoicesCount = 0;

  for (const invoice of invoices) {
    if (new Date(invoice.createdAt).toDateString() === today) {
      todayInvoicesCount++;
    }
  }

  const lowStockItems = inventory.filter((item) => {
    let min = 10;

    if (item.minStock !== undefined) {
      min = item.minStock;
    }

    return item.quantity <= min;
  });

  const recentInvoices = [...invoices]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((invoice, index) => ({
      ...invoice,
      invoiceNumber: index + 1,
    }))
    .reverse()
    .slice(0, 5);

  return (
    <main className="staff-dashboard">
      <div className="staff-header">
        <div>
          <h1>Overview</h1>
          <p className="staff-breadcrumb">Workspace / Overview</p>
        </div>

        <div className="staff-date">
          <CalendarDays size={16} />
          <span>{formattedDate}</span>
        </div>
      </div>

      <section className="staff-banner">
        <h2>Welcome back, {user?.username || "Staff"}!</h2>

        <p>Here&apos;s what&apos;s happening in your warehouse today.</p>

        <div className="staff-banner-actions">
          <button
            type="button"
            className="staff-btn-primary"
            onClick={() => navigate("/dashboard/invoices/new")}
          >
            <Plus size={17} />
            Create Invoice
          </button>

          <button
            type="button"
            className="staff-btn-secondary"
            onClick={() => navigate("/dashboard/customers")}
          >
            <UserRoundPlus size={17} />
            Add Customer
          </button>
        </div>
      </section>

      <section className="staff-stats-grid">
        <div className="staff-stat-card">
          <div className="staff-stat-top">
            <span>Today&apos;s Invoices</span>

            <div className="staff-stat-icon purple">
              <ReceiptText size={19} />
            </div>
          </div>

          <h3>{todayInvoicesCount}</h3>
        </div>

        <div className="staff-stat-card">
          <div className="staff-stat-top">
            <span>Total Products</span>

            <div className="staff-stat-icon blue">
              <Package size={19} />
            </div>
          </div>

          <h3>{inventory.length}</h3>
        </div>

        <div className="staff-stat-card">
          <div className="staff-stat-top">
            <span>Low Stock</span>

            <div className="staff-stat-icon warning">
              <TriangleAlert size={19} />
            </div>
          </div>

          <h3>{lowStockItems.length}</h3>
        </div>

        <div className="staff-stat-card">
          <div className="staff-stat-top">
            <span>Total Customers</span>

            <div className="staff-stat-icon green">
              <Users size={19} />
            </div>
          </div>

          <h3>{customers.length}</h3>
        </div>
      </section>

      <section className="staff-card">
        <div className="staff-card-header">
          <h3>Recent Invoices</h3>

          <button
            type="button"
            className="staff-link-btn"
            onClick={() => navigate("/dashboard/invoices")}
          >
            View all
          </button>
        </div>

        {recentInvoices.length > 0 ? (
          <>
            <div className="staff-table-wrapper">
              <table className="staff-table">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th>Amount</th>
                  </tr>
                </thead>

                <tbody>
                  {recentInvoices.map((invoice) => (
                    <tr
                      key={invoice._id}
                      onClick={() =>
                        navigate(`/dashboard/invoices/${invoice._id}`)
                      }
                    >
                      <td className="staff-invoice-id">
                        #INV-{String(invoice.invoiceNumber).padStart(4, "0")}
                      </td>

                      <td>
                        {invoice.customer?.shopName || "Unknown Customer"}
                      </td>

                      <td className="staff-invoice-amount">
                        {Number(invoice.totalAmount || 0).toFixed(3)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="staff-table-note">Amounts in BHD</p>
          </>
        ) : (
          <p className="staff-empty">No invoices yet.</p>
        )}
      </section>

      <section className="staff-card">
        <div className="staff-card-header">
          <h3>Low Stock Alert</h3>

          <button
            type="button"
            className="staff-link-btn"
            onClick={() => navigate("/dashboard/inventory")}
          >
            View inventory
          </button>
        </div>

        {lowStockItems.length > 0 ? (
          <div className="staff-alert-list">
            {lowStockItems.slice(0, 5).map((item) => {
              let min = 10;

              if (item.minStock !== undefined) {
                min = item.minStock;
              }

              const isOut = item.quantity <= 0;
              let widthPercent = 0;

              if (!isOut) {
                widthPercent = Math.min((item.quantity / min) * 100, 100);
              }

              return (
                <div className="staff-alert-item" key={item._id}>
                  <div className="staff-alert-icon">
                    <Package size={18} />
                  </div>

                  <div className="staff-alert-body">
                    <div className="staff-alert-top">
                      <h4>{item.name}</h4>

                      <span
                        className={isOut ? "staff-out-text" : "staff-left-text"}
                      >
                        {isOut ? "Out of stock" : `${item.quantity} left`}
                      </span>
                    </div>

                    <div className="staff-progress-bar">
                      <div
                        className="staff-progress-fill"
                        style={{ width: `${widthPercent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="staff-empty">All products are well stocked.</p>
        )}
      </section>
    </main>
  );
}

export default StaffDashboard;