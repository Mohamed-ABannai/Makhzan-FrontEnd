import { useEffect, useState } from "react";
import { Link } from "react-router";
import { getInventory } from "../services/inventoryService";
import { getInvoices } from "../services/invoiceService";
import { getCategories } from "../services/categoryService";

export default function Dashboard({ user }) {
  const [items, setItems] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [categories, setCategories] = useState([]);

  async function loadDashboard() {
    try {
      const [invData, orderData, catData] = await Promise.all([
        getInventory(),
        getInvoices(),
        getCategories(),
      ]);
      setItems(invData);
      setInvoices(orderData);
      setCategories(catData);
    } catch (err) {
      console.error(err);
    }
  }
  
  useEffect(() => {
    loadDashboard();
  }, []);

  const totalRevenue = invoices.reduce(
    (sum, inv) => sum + (inv.totalAmount || 0),
    0,
  );
  const lowStockItems = items.filter((item) => item.quantity <= item.minStock);

  const stats = [
    {
      value: `${totalRevenue.toFixed(2)} BHD`,
      label: `Revenue from ${invoices.length} Invoices`,
      color: "primary",
      percent: Math.min(100, invoices.length * 10),
    },
    {
      value: items.length,
      label: "Products in Inventory",
      color: "info",
      percent: Math.min(100, items.length * 5),
    },
    {
      value: lowStockItems.length,
      label: "Low-Stock Alerts",
      color: "secondary",
      percent: items.length
        ? Math.round((lowStockItems.length / items.length) * 100)
        : 0,
    },
    {
      value: categories.length,
      label: "Active Categories",
      color: "warning",
      percent: Math.min(100, categories.length * 15),
    },
  ];

  return (
    <div>
      {/* Header */}
      <div className="mb-7 flex flex-wrap items-start justify-between gap-6">
        <div>
          <h2 className="mb-2.5 text-4xl leading-[1.2] font-bold text-default">
            Hi {user.username}
          </h2>
          <p className="mb-0 text-muted">
            Welcome back to Makhzan warehouse dashboard
          </p>
        </div>
        <div className="flex flex-wrap gap-3 pt-1.5">
          <Link to="/invoices" className="btn btn-outline-neutral no-underline">
            + New Invoice
          </Link>
          {user.role === "admin" && (
            <Link to="/inventory" className="btn btn-primary no-underline">
              + Add Product
            </Link>
          )}
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => (
          <div key={stat.label} className="card">
            <div className="card-body">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="mb-1.5 text-2xl leading-tight font-bold text-default">
                    {stat.value}
                  </p>
                  <p className="mb-0 text-muted">{stat.label}</p>
                </div>
                <span className={`size-3 rounded-full bg-${stat.color}`} />
              </div>
              <div className="mt-5 flex items-center gap-4">
                <div className="progress grow">
                  <div
                    className={`progress-bar bg-${stat.color}`}
                    style={{ width: `${stat.percent}%` }}
                  />
                </div>
                <span className="text-xs text-muted">{stat.percent}%</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Bottom Cards: Recent Invoices & Low Stock */}
      <div className="mt-3.5 grid gap-3 xl:grid-cols-3">
        <div className="card xl:col-span-2">
          <div className="card-body px-4 pb-4">
            <div className="px-4">
              <h3 className="card-title mb-1.5">Recent Invoices</h3>
              <p className="card-subtitle mb-0">Latest wholesale orders</p>
            </div>
            <div className="mt-4.5 overflow-x-auto">
              <table className="table table-striped-odd mb-0 whitespace-nowrap">
                <thead>
                  <tr>
                    <th>Customer</th>
                    <th>Created By</th>
                    <th>Items</th>
                    <th className="text-end">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.slice(0, 5).map((inv) => (
                    <tr key={inv._id}>
                      <td className="font-medium">
                        {inv.customer?.shopName || "Customer"}
                      </td>
                      <td>{inv.createdBy?.username || "—"}</td>
                      <td>{inv.items?.length || 0} items</td>
                      <td className="text-end font-semibold">
                        {inv.totalAmount?.toFixed(2)} BHD
                      </td>
                    </tr>
                  ))}
                  {invoices.length === 0 && (
                    <tr>
                      <td colSpan="4" className="text-center text-muted">
                        No invoices yet.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-body">
            <h3 className="card-title mb-1.5">Low-Stock Items</h3>
            <p className="card-subtitle mb-4">
              {lowStockItems.length} products at or below minimum stock
            </p>
            <div className="flex flex-col gap-3">
              {lowStockItems.slice(0, 5).map((item) => (
                <div
                  key={item._id}
                  className="flex items-center justify-between rounded-lg bg-subtle p-3"
                >
                  <div>
                    <p className="mb-0.5 font-medium text-default">
                      {item.name}
                    </p>
                    <p className="mb-0 text-xs text-muted">SKU: {item.sku}</p>
                  </div>
                  <span className="badge bg-secondary-lighter text-secondary-dark">
                    {item.quantity} left
                  </span>
                </div>
              ))}
              {lowStockItems.length === 0 && (
                <p className="text-muted">All stock levels look healthy.</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
