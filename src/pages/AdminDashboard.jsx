import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import {
  Wallet,
  Boxes,
  Package,
  ReceiptText,
  Users,
  Truck,
  ShieldCheck,
  Layers,
  CalendarDays,
  Plus,
  ArrowUpRight,
  ArrowRight,
  TriangleAlert,
  PackagePlus,
  UserRoundPlus,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ChartNoAxesCombined,
  LayoutGrid,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { getInventory } from "../services/inventoryService";
import { getInvoices } from "../services/invoiceService";
import { getCustomers } from "../services/customerService";
import { getSuppliers } from "../services/supplierService";
import { getUsers } from "../services/userService";
import Logo from "../assets/images/Makhzan-erp.png";
import "../styles/AdminDashboard.css";

const COLORS = {
  primary: "#4a2e7f",
  warning: "#d97706",
  danger: "#dc2626",
};

const formatCurrency = (amount) =>
  Number(amount || 0).toLocaleString("en-BH", {
    minimumFractionDigits: 3,
    maximumFractionDigits: 3,
  });

const formatDate = (date) =>
  new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

const getStockStatus = (product) => {
  const quantity = Number(product.quantity);
  const minStock = Number(product.minStock ?? 10);

  if (quantity <= 0) return "out";
  if (quantity <= minStock) return "low";

  return "available";
};

const quickActions = [
  {
    title: "Manage Inventory",
    description: "Products and stock levels",
    icon: PackagePlus,
    path: "/dashboard/inventory",
  },
  {
    title: "Create Invoice",
    description: "Record a new sale",
    icon: ReceiptText,
    path: "/dashboard/invoices/new",
  },
  {
    title: "Manage Customers",
    description: "Customer information",
    icon: UserRoundPlus,
    path: "/dashboard/customers",
  },
  {
    title: "Manage Staff",
    description: "Staff accounts and access",
    icon: ShieldCheck,
    path: "/dashboard/staff",
  },
  {
    title: "Manage Suppliers",
    description: "Supplier information",
    icon: Truck,
    path: "/dashboard/suppliers",
  },
  {
    title: "Manage Categories",
    description: "Product organization",
    icon: Layers,
    path: "/dashboard/categories",
  },
];

function StatCard({ title, value, icon: Icon, color, subtitle, currency }) {
  return (
    <article className="admin-stat-card">
      <div className="admin-stat-header">
        <span>{title}</span>
        <div className={`admin-stat-icon ${color}`}>
          <Icon size={22} />
        </div>
      </div>

      <div className="admin-stat-value">
        <h2>{value}</h2>
        {currency && <span>BHD</span>}
      </div>

      <p>{subtitle}</p>
    </article>
  );
}

function ManagementCard({ title, value, icon: Icon, onClick }) {
  return (
    <button type="button" className="admin-management-card" onClick={onClick}>
      <div className="admin-management-icon">
        <Icon size={23} />
      </div>

      <div className="admin-management-info">
        <span>{title}</span>
        <h3>{value}</h3>
      </div>

      <ArrowUpRight size={18} className="admin-management-arrow" />
    </button>
  );
}

function EmptyState({
  icon: Icon,
  title,
  description,
  actionLabel,
  onAction,
  variant = "",
}) {
  return (
    <div className={`admin-empty-state ${variant}`}>
      <div className="admin-empty-icon">
        <Icon size={25} />
      </div>

      <h4>{title}</h4>
      <p>{description}</p>

      {actionLabel && onAction && (
        <button type="button" className="admin-empty-button" onClick={onAction}>
          {actionLabel}
          <ArrowRight size={15} />
        </button>
      )}
    </div>
  );
}

function AdminDashboard({ user }) {
  const navigate = useNavigate();
  const isAdmin = user?.role === "admin";

  const [inventory, setInventory] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [staff, setStaff] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState(7);
  const requestId = useRef(0);

  const fetchDashboardData = useCallback(async () => {
    if (!isAdmin) return;

    const currentRequest = ++requestId.current;

    setLoading(true);
    setError("");

    try {
      const inventoryData = await getInventory();
      const invoicesData = await getInvoices();
      const customersData = await getCustomers();
      const suppliersData = await getSuppliers();
      const usersData = await getUsers();

      if (!Array.isArray(inventoryData)) {
        throw new Error("Unable to load inventory data.");
      }

      if (!Array.isArray(invoicesData)) {
        throw new Error("Unable to load invoices data.");
      }

      if (!Array.isArray(customersData)) {
        throw new Error("Unable to load customers data.");
      }

      if (!Array.isArray(suppliersData)) {
        throw new Error("Unable to load suppliers data.");
      }

      if (!Array.isArray(usersData)) {
        throw new Error("Unable to load staff data.");
      }

      if (currentRequest !== requestId.current) return;

      setInventory(inventoryData);
      setInvoices(invoicesData);
      setCustomers(customersData);
      setSuppliers(suppliersData);
      setStaff(usersData.filter((item) => item.role === "staff"));
    } catch (err) {
      if (currentRequest !== requestId.current) return;

      setError(
        err?.response?.data?.message ||
          err.message ||
          "Unable to load dashboard data.",
      );
    } finally {
      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }, [isAdmin]);

  useEffect(() => {
    fetchDashboardData();

    return () => {
      requestId.current += 1;
    };
  }, [fetchDashboardData]);

  const statistics = {
    totalRevenue: invoices.reduce(
      (total, invoice) => total + Number(invoice.totalAmount || 0),
      0,
    ),

    inventoryValue: inventory.reduce(
      (total, product) =>
        total + Number(product.costPrice || 0) * Number(product.quantity || 0),
      0,
    ),

    totalProducts: inventory.length,
    totalInvoices: invoices.length,

    availableProducts: inventory.filter(
      (product) => getStockStatus(product) === "available",
    ).length,

    lowStockProducts: inventory.filter(
      (product) => getStockStatus(product) === "low",
    ).length,

    outOfStockProducts: inventory.filter(
      (product) => getStockStatus(product) === "out",
    ).length,
  };

  const salesData = [];

  for (let index = 0; index < period; index++) {
    const date = new Date();
    date.setDate(date.getDate() - (period - 1 - index));

    const dailyInvoices = invoices.filter(
      (invoice) =>
        new Date(invoice.createdAt).toDateString() === date.toDateString(),
    );

    salesData.push({
      key: date.toDateString(),
      name: date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
      }),
      sales: dailyInvoices.reduce(
        (total, invoice) => total + Number(invoice.totalAmount || 0),
        0,
      ),
      count: dailyInvoices.length,
    });
  }

  const periodRevenue = salesData.reduce((total, day) => total + day.sales, 0);

  const hasSalesData = salesData.some((day) => day.count > 0);

  const inventoryStatus = [
    {
      name: "In Stock",
      value: statistics.availableProducts,
      color: COLORS.primary,
    },
    {
      name: "Low Stock",
      value: statistics.lowStockProducts,
      color: COLORS.warning,
    },
    {
      name: "Out of Stock",
      value: statistics.outOfStockProducts,
      color: COLORS.danger,
    },
  ];

  const recentInvoices = [...invoices]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((invoice, index) => ({
      ...invoice,
      invoiceNumber: index + 1,
    }))
    .reverse()
    .slice(0, 5);

  const stockAlerts = inventory
    .filter((product) => getStockStatus(product) !== "available")
    .sort((a, b) => a.quantity - b.quantity)
    .slice(0, 5);

  function handleRefresh() {
    fetchDashboardData();
  }

  if (!isAdmin) {
    return (
      <div className="admin-dashboard-state">
        <ShieldCheck size={36} />
        <h3>Access restricted</h3>
        <p>This dashboard is available to administrators only.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="admin-dashboard-state">
        <LoaderCircle size={36} className="admin-loading-spinner" />

        <h3>Loading dashboard</h3>
        <p>Fetching your warehouse information...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="admin-dashboard-state admin-error-state">
        <AlertCircle size={38} />
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>

        <button
          type="button"
          className="admin-primary-button"
          onClick={handleRefresh}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  return (
    <main className="admin-dashboard">
      <header className="admin-dashboard-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p>Monitor your warehouse and business performance.</p>
        </div>

        <div className="admin-header-actions">
          <div className="admin-dashboard-date">
            <CalendarDays size={17} />
            <span>{formatDate(new Date())}</span>
          </div>

          <button
            type="button"
            className="admin-refresh-button"
            onClick={handleRefresh}
            aria-label="Refresh dashboard"
            title="Refresh dashboard"
          >
            <RefreshCw size={18} />
          </button>
        </div>
      </header>

      <section className="admin-welcome-banner">
        <div className="admin-welcome-content">
          <span className="admin-welcome-label">ADMIN WORKSPACE</span>

          <h2>Welcome back, {user?.firstName || user?.username || "Admin"}!</h2>

          <p>Manage your warehouse and keep your business moving.</p>

          <div className="admin-welcome-actions">
            <button
              type="button"
              className="admin-banner-primary"
              onClick={() => navigate("/dashboard/inventory")}
            >
              <Package size={18} />
              Manage Inventory
            </button>

            <button
              type="button"
              className="admin-banner-secondary"
              onClick={() => navigate("/dashboard/invoices/new")}
            >
              <Plus size={18} />
              Create Invoice
            </button>
          </div>
        </div>

        <div className="admin-welcome-brand">
          <img src={Logo} alt="Makhzan ERP" />
        </div>
      </section>

      <section className="admin-stats-grid">
        <StatCard
          title="Total Sales Revenue"
          value={formatCurrency(statistics.totalRevenue)}
          icon={Wallet}
          color="green"
          subtitle="All recorded sales"
          currency
        />

        <StatCard
          title="Inventory Cost Value"
          value={formatCurrency(statistics.inventoryValue)}
          icon={Boxes}
          color="purple"
          subtitle="Current stock valuation"
          currency
        />

        <StatCard
          title="Total Products"
          value={statistics.totalProducts}
          icon={Package}
          color="purple"
          subtitle="Registered inventory products"
        />

        <StatCard
          title="Total Invoices"
          value={statistics.totalInvoices}
          icon={ReceiptText}
          color="blue"
          subtitle="Recorded sales transactions"
        />
      </section>

      <section className="admin-management-grid">
        <ManagementCard
          title="Total Customers"
          value={customers.length}
          icon={Users}
          onClick={() => navigate("/dashboard/customers")}
        />

        <ManagementCard
          title="Total Suppliers"
          value={suppliers.length}
          icon={Truck}
          onClick={() => navigate("/dashboard/suppliers")}
        />

        <ManagementCard
          title="Staff Members"
          value={staff.length}
          icon={ShieldCheck}
          onClick={() => navigate("/dashboard/staff")}
        />
      </section>

      <section className="admin-card admin-quick-actions">
        <div className="admin-card-header">
          <div>
            <h3>Quick Actions</h3>
            <p>Access your everyday management tools.</p>
          </div>

          <LayoutGrid size={21} className="admin-section-icon" />
        </div>

        <div className="admin-quick-actions-grid">
          {quickActions.map(({ title, description, icon: Icon, path }) => (
            <button
              type="button"
              className="admin-quick-action"
              key={title}
              onClick={() => navigate(path)}
            >
              <div className="admin-quick-action-icon">
                <Icon size={21} />
              </div>

              <div className="admin-quick-action-text">
                <strong>{title}</strong>
                <span>{description}</span>
              </div>

              <ArrowUpRight size={16} className="admin-quick-action-arrow" />
            </button>
          ))}
        </div>
      </section>

      <section className="admin-charts-grid">
        <article className="admin-card admin-sales-card">
          <div className="admin-card-header">
            <div>
              <h3>Sales Overview</h3>
              <p>Track your sales revenue over time.</p>
            </div>

            <select
              className="admin-period-select"
              value={period}
              onChange={(event) => setPeriod(Number(event.target.value))}
              aria-label="Sales period"
            >
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={30}>Last 30 days</option>
            </select>
          </div>

          <div className="admin-chart-total">
            <h2>{formatCurrency(periodRevenue)}</h2>
            <span>BHD</span>
          </div>

          {hasSalesData ? (
            <div className="admin-sales-chart">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart
                  data={salesData}
                  margin={{
                    top: 10,
                    right: 8,
                    left: 0,
                    bottom: 0,
                  }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    vertical={false}
                    stroke="#e5e7eb"
                  />

                  <XAxis
                    dataKey="name"
                    axisLine={false}
                    tickLine={false}
                    tick={{
                      fill: "#746b81",
                      fontSize: 11,
                    }}
                    minTickGap={15}
                  />

                  <YAxis
                    axisLine={false}
                    tickLine={false}
                    width={55}
                    tick={{
                      fill: "#746b81",
                      fontSize: 11,
                    }}
                  />

                  <Tooltip
                    formatter={(value) => [
                      `${formatCurrency(value)} BHD`,
                      "Sales",
                    ]}
                    cursor={{ fill: "#f3eff9" }}
                    contentStyle={{
                      borderRadius: "10px",
                      border: "1px solid #e5e7eb",
                      fontSize: "13px",
                    }}
                  />

                  <Bar
                    dataKey="sales"
                    fill={COLORS.primary}
                    radius={[5, 5, 0, 0]}
                    maxBarSize={36}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState
              icon={ChartNoAxesCombined}
              title="No sales in this period"
              description="Sales analytics will appear when invoices are recorded within the selected period."
              actionLabel="View Invoices"
              onAction={() => navigate("/dashboard/invoices")}
            />
          )}
        </article>

        <article className="admin-card admin-inventory-card">
          <div className="admin-card-header">
            <div>
              <h3>Inventory Status</h3>
              <p>Current product availability.</p>
            </div>

            <Package size={21} className="admin-section-icon" />
          </div>

          <div className="admin-donut-container">
            {statistics.totalProducts > 0 ? (
              <ResponsiveContainer width="100%" height={190}>
                <PieChart>
                  <Pie
                    data={inventoryStatus.filter((item) => item.value > 0)}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius="62%"
                    outerRadius="86%"
                    paddingAngle={2}
                    stroke="none"
                  >
                    {inventoryStatus
                      .filter((item) => item.value > 0)
                      .map((item) => (
                        <Cell key={item.name} fill={item.color} />
                      ))}
                  </Pie>

                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="admin-empty-donut" />
            )}

            <div className="admin-donut-center">
              <h2>{statistics.totalProducts}</h2>
              <span>Products</span>
            </div>
          </div>

          <div className="admin-inventory-legend">
            {inventoryStatus.map((item) => (
              <div className="admin-legend-item" key={item.name}>
                <span
                  className="admin-legend-dot"
                  style={{ backgroundColor: item.color }}
                />

                <span className="admin-legend-label">{item.name}</span>

                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="admin-activity-grid">
        <article className="admin-card admin-recent-invoices">
          <div className="admin-card-header">
            <div>
              <h3>Recent Invoices</h3>
              <p>Latest recorded sales transactions.</p>
            </div>

            <button
              type="button"
              className="admin-view-button"
              onClick={() => navigate("/dashboard/invoices")}
            >
              View All
              <ArrowRight size={15} />
            </button>
          </div>

          {recentInvoices.length > 0 ? (
            <div className="admin-table-wrapper">
              <table className="admin-invoices-table">
                <thead>
                  <tr>
                    <th>Invoice</th>
                    <th>Customer</th>
                    <th>Date</th>
                    <th>Total (BHD)</th>
                    <th>View</th>
                  </tr>
                </thead>

                <tbody>
                  {recentInvoices.map((invoice) => (
                    <tr key={invoice._id}>
                      <td>
                        <button
                          type="button"
                          className="admin-invoice-id"
                          onClick={() =>
                            navigate(`/dashboard/invoices/${invoice._id}`)
                          }
                        >
                          #INV-{String(invoice.invoiceNumber).padStart(4, "0")}
                        </button>
                      </td>

                      <td>
                        {invoice.customer?.shopName || "Unknown Customer"}
                      </td>

                      <td>{formatDate(invoice.createdAt)}</td>

                      <td className="admin-invoice-amount">
                        {formatCurrency(invoice.totalAmount)}
                      </td>

                      <td>
                        <button
                          type="button"
                          className="admin-invoice-view"
                          onClick={() =>
                            navigate(`/dashboard/invoices/${invoice._id}`)
                          }
                          aria-label={`View invoice ${invoice._id}`}
                        >
                          <ArrowUpRight size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState
              icon={ReceiptText}
              title="No invoices yet"
              description="Your latest sales transactions will appear here."
              actionLabel="Create First Invoice"
              onAction={() => navigate("/dashboard/invoices/new")}
            />
          )}
        </article>

        <article className="admin-card admin-stock-card">
          <div className="admin-card-header">
            <div>
              <h3>Stock Alerts</h3>
              <p>Products requiring your attention.</p>
            </div>

            <div className="admin-alert-icon">
              <TriangleAlert size={20} />
            </div>
          </div>

          {stockAlerts.length > 0 ? (
            <div className="admin-stock-list">
              {stockAlerts.map((product) => {
                const isOutOfStock = getStockStatus(product) === "out";

                const percentage =
                  product.minStock > 0
                    ? Math.max(
                        0,
                        Math.min(
                          (product.quantity / product.minStock) * 100,
                          100,
                        ),
                      )
                    : 0;

                return (
                  <div className="admin-stock-item" key={product._id}>
                    <div
                      className={`admin-stock-icon ${
                        isOutOfStock ? "danger" : "warning"
                      }`}
                    >
                      <Package size={19} />
                    </div>

                    <div className="admin-stock-info">
                      <h4>{product.name}</h4>

                      <p>
                        {product.quantity} remaining · Min {product.minStock}
                      </p>

                      <div className="admin-stock-progress">
                        <div
                          className={
                            isOutOfStock
                              ? "admin-progress-danger"
                              : "admin-progress-warning"
                          }
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>

                    <span
                      className={`admin-stock-badge ${
                        isOutOfStock ? "danger" : "warning"
                      }`}
                    >
                      {isOutOfStock ? "Out of Stock" : "Low Stock"}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState
              icon={inventory.length > 0 ? ShieldCheck : Package}
              variant={inventory.length > 0 ? "admin-stock-healthy" : ""}
              title={
                inventory.length > 0
                  ? "Stock levels are healthy"
                  : "No inventory products yet"
              }
              description={
                inventory.length > 0
                  ? "No products require restocking."
                  : "Add inventory products to start monitoring stock."
              }
            />
          )}

          <button
            type="button"
            className="admin-stock-footer"
            onClick={() => navigate("/dashboard/inventory")}
          >
            View Inventory
            <ArrowRight size={16} />
          </button>
        </article>
      </section>

      <footer className="admin-dashboard-footer">
        <span>© {new Date().getFullYear()} Makhzan ERP</span>
        <span>Warehouse Management System</span>
      </footer>
    </main>
  );
}

export default AdminDashboard;