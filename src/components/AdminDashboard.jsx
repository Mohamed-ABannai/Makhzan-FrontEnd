import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import api from "../services/api";
import Sidebar from "./Sidebar";
import "./admin.css";

const money = (n) =>
  new Intl.NumberFormat("en-BH", { style: "currency", currency: "BHD" }).format(n,);
const number = (n) => new Intl.NumberFormat("en").format(n);
const sum = (rows) =>
  rows.reduce((total, row) => total + Number(row.totalAmount || 0), 0);

export default function AdminDashboard({ user, setUser }) {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [section, setSection] = useState("Dashboard");
  const [data, setData] = useState({});
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    setLoading(true);
    const keys = [
      "inventory",
      "customers",
      "invoices",
      "categories",
      "suppliers",
    ];
    Promise.allSettled(
      keys.map((key) => api.get("/" + key, { timeout: 15000 })),
    ).then((results) => {
      if (!active) return;
      const next = {},
        failed = [];
      results.forEach((result, i) => {
        if (result.status === "fulfilled" && Array.isArray(result.value.data))
          next[keys[i]] = result.value.data;
        else failed.push(keys[i]);
      });
      setData(next);
      setErrors(failed);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [refresh]);
  const inventory = data.inventory || [],
    invoices = data.invoices || [];
  const low = inventory.filter(
    (p) => p.minStock != null && Number(p.quantity) <= Number(p.minStock),
  );
  const months = Array.from({ length: 6 }, (_, i) => {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - 5 + i);
    return {
      label: d.toLocaleString("en", { month: "short" }),
      value: sum(
        invoices.filter((row) => {
          const t = new Date(row.createdAt);
          return (
            t.getMonth() === d.getMonth() && t.getFullYear() === d.getFullYear()
          );
        }),
      ),
    };
  });
  const max = Math.max(1, ...months.map((m) => m.value));
  const name = user?.firstName || user?.username || "Admin";
  const metrics = [
    [
      "Total sales",
      "invoices",
      money(sum(invoices)),
      "↗",
      "All recorded invoices",
    ],
    [
      "Products",
      "inventory",
      number(inventory.length),
      "▦",
      "Inventory catalog",
    ],
    [
      "Customers",
      "customers",
      number(data.customers?.length || 0),
      "◎",
      "Registered customers",
    ],
    [
      "Invoices",
      "invoices",
      number(invoices.length),
      "▤",
      "All sales invoices",
    ],
  ];
  function logout() {
    localStorage.removeItem("token");
    setUser?.(null);
    navigate("/", { replace: true });
  }
  function select(value) {
    setSection(value);
    setOpen(false);
  }
  return (
    <div className="mk-shell">
      <Sidebar
        open={open}
        section={section}
        onSelect={select}
        onLogout={logout}
        onClose={() => setOpen(false)}
      />
      <div className="mk-main">
        <header className="mk-top">
          <div className="mk-crumb">
            <button
              className="mk-menu"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              ☰
            </button>
            <span>
              Workspace / <b>{section}</b>
            </span>
          </div>
          <div className="mk-profile">
            <span className="mk-avatar">{name[0].toUpperCase()}</span>
            <div>
              <b>{name}</b>
              <small>Administrator</small>
            </div>
          </div>
        </header>
        <main className="mk-content">
          {section !== "Dashboard" ? (
            <section className="mk-panel mk-placeholder">
              <span className="mk-kicker">WORKSPACE</span>
              <h1>{section}</h1>
              <p>This module is reserved for your future page.</p>
              <button className="mk-button" onClick={() => select("Dashboard")}>
                Back to overview
              </button>
            </section>
          ) : (
            <>
              <div className="mk-heading">
                <div>
                  <span className="mk-kicker">BUSINESS OVERVIEW</span>
                  <h1>Welcome back, {name}.</h1>
                  <p>Here’s what’s happening across your business.</p>
                </div>
                <button
                  className="mk-button"
                  onClick={() => setRefresh((r) => r + 1)}
                  disabled={loading}
                >
                  {loading ? "Loading…" : "↻ Refresh data"}
                </button>
              </div>
              {errors.length > 0 && (
                <div className="mk-warning" role="alert">
                  Unable to load: {errors.join(", ")}. Unavailable metrics are
                  shown as —.
                </div>
              )}
              <div className="mk-metrics">
                {metrics.map(([label, key, value, icon, desc]) => (
                  <article className="mk-panel mk-metric" key={label}>
                    <div className="mk-metric-top">
                      <span>{label}</span>
                      <span className="mk-symbol">{icon}</span>
                    </div>
                    <strong>{loading || !data[key] ? "—" : value}</strong>
                    <small>{desc}</small>
                  </article>
                ))}
              </div>
              <div className="mk-middle">
                <section className="mk-panel">
                  <div className="mk-panel-head">
                    <div>
                      <h2>Sales overview</h2>
                      <p>Invoice totals · Last 6 months</p>
                    </div>
                    <span className="mk-tag">BHD</span>
                  </div>
                  {!loading && data.invoices ? (
                    <div
                      className="mk-chart"
                      role="img"
                      aria-label={months
                        .map((m) => `${m.label}: ${money(m.value)}`)
                        .join(", ")}
                    >
                      {months.map((m) => (
                        <div className="mk-barcol" key={m.label}>
                          <small>{money(m.value)}</small>
                          <div className="mk-bartrack">
                            <div
                              className="mk-bar"
                              style={{ height: `${(m.value / max) * 100}%` }}
                            />
                          </div>
                          <span>{m.label}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="mk-empty">
                      {loading ? "Loading sales…" : "Sales unavailable"}
                    </p>
                  )}
                </section>
                <section className="mk-panel">
                  <div className="mk-panel-head">
                    <div>
                      <h2>Inventory health</h2>
                      <p>Stock at or below minimum</p>
                    </div>
                    <span className="mk-tag mk-amber">Stock watch</span>
                  </div>
                  <div className="mk-stock-number">
                    {loading || !data.inventory ? "—" : low.length}
                    <small> products need attention</small>
                  </div>
                  <div className="mk-progress">
                    <div
                      style={{
                        width: `${inventory.length ? (low.length / inventory.length) * 100 : 0}%`,
                      }}
                    />
                  </div>
                  <div className="mk-stock-list">
                    {low.slice(0, 4).map((p) => (
                      <div key={p._id}>
                        <span>
                          <b>{p.name}</b>
                          <small>{p.sku}</small>
                        </span>
                        <span className="mk-tag mk-amber">
                          {p.quantity} left
                        </span>
                      </div>
                    ))}
                    {!loading && data.inventory && !low.length && (
                      <p>No low-stock products.</p>
                    )}
                  </div>
                  <button
                    className="mk-textbutton"
                    onClick={() => select("Inventory")}
                  >
                    View inventory →
                  </button>
                </section>
              </div>
              <section className="mk-panel">
                <div className="mk-panel-head">
                  <div>
                    <h2>Recent invoices</h2>
                    <p>Latest recorded sales transactions</p>
                  </div>
                  <button
                    className="mk-textbutton"
                    onClick={() => select("Invoices")}
                  >
                    View all →
                  </button>
                </div>
                <div className="mk-tablewrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Invoice ID</th>
                        <th>Customer</th>
                        <th>Created by</th>
                        <th>Date</th>
                        <th>Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.slice(0, 6).map((row) => (
                        <tr key={row._id}>
                          <td className="mk-id">
                            #{String(row._id).slice(-6).toUpperCase()}
                          </td>
                          <td>{row.customer?.shopName || "—"}</td>
                          <td>{row.createdBy?.username || "—"}</td>
                          <td>
                            {row.createdAt
                              ? new Date(row.createdAt).toLocaleDateString(
                                  "en-GB",
                                )
                              : "—"}
                          </td>
                          <td>
                            <b>{money(Number(row.totalAmount || 0))}</b>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {!invoices.length && (
                    <p className="mk-empty">
                      {loading
                        ? "Loading invoices…"
                        : data.invoices
                          ? "No invoices yet."
                          : "Invoices unavailable."}
                    </p>
                  )}
                </div>
              </section>
              <footer className="mk-footer">
                MAKHZAN ERP <span>Operations workspace</span>
              </footer>
            </>
          )}
        </main>
      </div>
    </div>
  );
}