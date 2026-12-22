import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  Plus,
  ReceiptText,
  CalendarDays,
  Wallet,
  TrendingUp,
  Search,
  Eye,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { getInvoices } from "../services/invoiceService";
import "../styles/InvoicesPage.css";

const ITEMS_PER_PAGE = 8;

function InvoicesPage({ user }) {
  const navigate = useNavigate();
  const isAdmin = user && user.role === "admin";

  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters & Pagination
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);

  async function fetchInvoices() {
    try {
      setLoading(true);
      setError("");

      const data = await getInvoices();

      if (typeof data === "string") {
        setError(data);
        return;
      }

      setInvoices(data);
    } catch (err) {
      setError("Unable to load invoices.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInvoices();
  }, []);

  if (loading) {
    return (
      <div className="invoices-state">
        <LoaderCircle size={36} className="invoices-spinner" />
        <h3>Loading invoices</h3>
        <p>Fetching sales transactions...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="invoices-state invoices-error-state">
        <AlertCircle size={38} />
        <h3>Unable to load invoices</h3>
        <p>{error}</p>
        <button
          type="button"
          className="invoices-btn-primary"
          onClick={fetchInvoices}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  // Assign chronological invoice numbers matching AdminDashboard & StaffDashboard
  const numberedInvoices = [...invoices]
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((invoice, index) => ({
      ...invoice,
      invoiceNumber: index + 1,
      formattedNumber: `#INV-${String(index + 1).padStart(4, "0")}`,
    }))
    .reverse();

  // Summary metrics
  const now = new Date();
  const todayString = now.toDateString();

  let todayInvoicesCount = 0;
  let totalSales = 0;
  let todaySales = 0;

  for (const invoice of numberedInvoices) {
    const amount = Number(invoice.totalAmount || 0);
    totalSales += amount;

    if (new Date(invoice.createdAt).toDateString() === todayString) {
      todayInvoicesCount++;
      todaySales += amount;
    }
  }

  // Filter by search and date
  const query = searchTerm.toLowerCase().trim();
  const filteredInvoices = numberedInvoices.filter((invoice) => {
    const invCode = invoice.formattedNumber.toLowerCase();
    const customerName = (invoice.customer?.shopName || "").toLowerCase();
    const creatorName = (
      invoice.createdBy?.firstName ||
      invoice.createdBy?.username ||
      invoice.user?.firstName ||
      invoice.user?.username ||
      ""
    ).toLowerCase();

    const matchesSearch =
      invCode.includes(query) ||
      customerName.includes(query) ||
      creatorName.includes(query);

    if (!matchesSearch) return false;

    if (dateFilter === "all") return true;

    const createdDate = new Date(invoice.createdAt);

    if (dateFilter === "today") {
      return createdDate.toDateString() === todayString;
    }

    if (dateFilter === "7days") {
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(now.getDate() - 7);
      return createdDate >= sevenDaysAgo;
    }

    if (dateFilter === "30days") {
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(now.getDate() - 30);
      return createdDate >= thirtyDaysAgo;
    }

    return true;
  });

  // Pagination calculations
  const totalPages = Math.max(
    1,
    Math.ceil(filteredInvoices.length / ITEMS_PER_PAGE),
  );
  const safePage = Math.min(currentPage, totalPages);
  const visiblePages = [];

  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) {
      visiblePages.push(i);
    }
  } else if (safePage <= 4) {
    visiblePages.push(1, 2, 3, 4, 5, "...", totalPages);
  } else if (safePage >= totalPages - 3) {
    visiblePages.push(
      1,
      "...",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    );
  } else {
    visiblePages.push(
      1,
      "...",
      safePage - 1,
      safePage,
      safePage + 1,
      "...",
      totalPages,
    );
  }
  const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
  const paginatedInvoices = filteredInvoices.slice(
    startIndex,
    startIndex + ITEMS_PER_PAGE,
  );

  function handleSearchChange(event) {
    setSearchTerm(event.target.value);
    setCurrentPage(1);
  }

  function handleDateFilterChange(value) {
    setDateFilter(value);
    setCurrentPage(1);
  }

  function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  }

  function getCreatorName(invoice) {
    const creator = invoice.createdBy || invoice.user;
    if (!creator) return "Staff";
    return creator.firstName || creator.username || "Staff";
  }

  function getItemsCount(invoice) {
    if (!Array.isArray(invoice.items)) return 0;
    return invoice.items.reduce(
      (total, item) => total + Number(item.quantity || 1),
      0,
    );
  }

  return (
    <main className="invoices-page">
      {/* Header */}
      <div className="invoices-header">
        <div>
          <p className="invoices-breadcrumb">Workspace / Invoices</p>
          <h1>Invoices</h1>
          <p className="invoices-subtitle">
            Create invoices and track sales transactions.
          </p>
        </div>

        <button
          type="button"
          className="invoices-btn-primary"
          onClick={() => navigate("/invoices/new")}
        >
          <Plus size={17} />
          Create Invoice
        </button>
      </div>

      {/* Clickable Stat Cards (2 for Staff, 4 for Admin) */}
      <section className="invoices-stats-grid">
        <button
          type="button"
          className={`invoices-stat-card ${dateFilter === "all" ? "active" : ""}`}
          onClick={() => handleDateFilterChange("all")}
        >
          <div className="invoices-stat-top">
            <span>Total Invoices</span>
            <div className="invoices-stat-icon purple">
              <ReceiptText size={18} />
            </div>
          </div>
          <h3>{numberedInvoices.length}</h3>
        </button>

        <button
          type="button"
          className={`invoices-stat-card ${dateFilter === "today" ? "active" : ""}`}
          onClick={() =>
            handleDateFilterChange(dateFilter === "today" ? "all" : "today")
          }
        >
          <div className="invoices-stat-top">
            <span>Today&apos;s Invoices</span>
            <div className="invoices-stat-icon blue">
              <CalendarDays size={18} />
            </div>
          </div>
          <h3>{todayInvoicesCount}</h3>
        </button>

        {isAdmin && (
          <>
            <button
              type="button"
              className={`invoices-stat-card ${dateFilter === "all" ? "active" : ""}`}
              onClick={() => handleDateFilterChange("all")}
            >
              <div className="invoices-stat-top">
                <span>Total Sales</span>
                <div className="invoices-stat-icon green">
                  <Wallet size={18} />
                </div>
              </div>
              <div className="invoices-stat-currency">
                <h3>{totalSales.toFixed(3)}</h3>
                <span>BHD</span>
              </div>
            </button>

            <button
              type="button"
              className={`invoices-stat-card ${dateFilter === "today" ? "active" : ""}`}
              onClick={() =>
                handleDateFilterChange(dateFilter === "today" ? "all" : "today")
              }
            >
              <div className="invoices-stat-top">
                <span>Today&apos;s Sales</span>
                <div className="invoices-stat-icon purple">
                  <TrendingUp size={18} />
                </div>
              </div>
              <div className="invoices-stat-currency">
                <h3>{todaySales.toFixed(3)}</h3>
                <span>BHD</span>
              </div>
            </button>
          </>
        )}
      </section>

      {/* All Invoices Table Card */}
      <section className="invoices-card">
        <div className="invoices-card-header">
          <h3>All Invoices</h3>
        </div>

        {/* Search + Date Filter */}
        <div className="invoices-filters">
          <div className="invoices-search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by invoice #, customer, or staff..."
              value={searchTerm}
              onChange={handleSearchChange}
            />
          </div>

          <select
            className="invoices-select"
            value={dateFilter}
            onChange={(event) => handleDateFilterChange(event.target.value)}
          >
            <option value="all">All dates</option>
            <option value="today">Today</option>
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
          </select>
        </div>

        {/* Table */}
        {paginatedInvoices.length > 0 ? (
          <div className="invoices-table-wrapper">
            <table className="invoices-table">
              <thead>
                <tr>
                  <th>Invoice</th>
                  <th>Customer</th>
                  <th>Date</th>
                  <th>Created by</th>
                  <th>Items</th>
                  <th>Total (BHD)</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedInvoices.map((invoice) => (
                  <tr
                    key={invoice._id}
                    onClick={() => navigate(`/invoices/${invoice._id}`)}
                  >
                    <td>
                      <div className="invoices-id-cell">
                        <div className="invoices-row-icon">
                          <ReceiptText size={15} />
                        </div>
                        <span className="invoices-id-text">
                          {invoice.formattedNumber}
                        </span>
                      </div>
                    </td>

                    <td className="invoices-customer-cell">
                      {invoice.customer?.shopName || "Unknown Customer"}
                    </td>

                    <td className="invoices-muted-cell">
                      {formatDate(invoice.createdAt)}
                    </td>

                    <td className="invoices-muted-cell">
                      {getCreatorName(invoice)}
                    </td>

                    <td className="invoices-muted-cell">
                      {getItemsCount(invoice)}
                    </td>

                    <td className="invoices-amount-cell">
                      {Number(invoice.totalAmount || 0).toFixed(3)}
                    </td>

                    <td onClick={(event) => event.stopPropagation()}>
                      <button
                        type="button"
                        className="invoices-view-btn"
                        onClick={() => navigate(`/invoices/${invoice._id}`)}
                      >
                        <Eye size={14} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="invoices-empty">
            {searchTerm || dateFilter !== "all"
              ? "No invoices match your current filters."
              : "No invoices recorded yet."}
          </p>
        )}

        {/* Footer & Pagination */}
        <div className="invoices-footer">
          <span>
            Showing {paginatedInvoices.length} of {filteredInvoices.length}{" "}
            invoices
          </span>

          <div className="invoices-pagination">
            <button
              type="button"
              className="invoices-page-arrow"
              disabled={safePage <= 1}
              onClick={() => setCurrentPage(safePage - 1)}
              aria-label="Previous page"
            >
              <ChevronLeft size={16} />
            </button>

            {visiblePages.map((pageNumber, index) =>
              pageNumber === "..." ? (
                <span key={`dots-${index}`} className="invoices-page-dots">
                  ...
                </span>
              ) : (
                <button
                  key={pageNumber}
                  type="button"
                  className={`invoices-page-number ${safePage === pageNumber ? "active" : ""}`}
                  onClick={() => setCurrentPage(pageNumber)}
                >
                  {pageNumber}
                </button>
              ),
            )}

            <button
              type="button"
              className="invoices-page-arrow"
              disabled={safePage >= totalPages}
              onClick={() => setCurrentPage(safePage + 1)}
              aria-label="Next page"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </section>
    </main>
  );
}

export default InvoicesPage;