import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import {
  ArrowLeft,
  Printer,
  Download,
  UserRound,
  Phone,
  MapPin,
  Lock,
  Copy,
  Check,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { getInvoice, getInvoices } from "../services/invoiceService";
import Logo from "../assets/images/Makhzan-erp.png";
import "../styles/InvoiceDetailsPage.css";

function InvoiceDetailsPage({ user }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const isAdmin = user && user.role === "admin";

  const [invoice, setInvoice] = useState(null);
  const [invoiceNumber, setInvoiceNumber] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);

  async function fetchInvoiceDetails() {
    try {
      setLoading(true);
      setError("");

      const [invoiceData, allInvoicesData] = await Promise.all([
        getInvoice(id),
        getInvoices(),
      ]);

      if (typeof invoiceData === "string") {
        setError(invoiceData);
        return;
      }

      setInvoice(invoiceData);

      if (Array.isArray(allInvoicesData)) {
        const sorted = [...allInvoicesData].sort(
          (a, b) => new Date(a.createdAt) - new Date(b.createdAt),
        );
        const foundIndex = sorted.findIndex(
          (item) => item._id === invoiceData._id,
        );
        if (foundIndex !== -1) {
          setInvoiceNumber(foundIndex + 1);
        }
      }
    } catch (err) {
      setError("Unable to load invoice details.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInvoiceDetails();
  }, [id]);

  if (loading) {
    return (
      <div className="inv-details-state">
        <LoaderCircle size={36} className="inv-details-spinner" />
        <h3>Loading invoice</h3>
        <p>Fetching transaction details...</p>
      </div>
    );
  }

  if (error || !invoice) {
    return (
      <div className="inv-details-state inv-details-error-state">
        <AlertCircle size={38} />
        <h3>Unable to load invoice</h3>
        <p>{error || "Invoice not found."}</p>
        <button
          type="button"
          className="inv-details-btn-primary"
          onClick={fetchInvoiceDetails}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  const formattedNumber = `#INV-${String(invoiceNumber).padStart(4, "0")}`;

  const formattedDate = new Date(invoice.createdAt).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });

  const creator = invoice.createdBy || invoice.user;
  const creatorName = creator?.firstName || creator?.username || "Staff";

  const items = Array.isArray(invoice.items) ? invoice.items : [];

  const totalProducts = items.length;
  const totalQuantity = items.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0,
  );

  // Admin-only estimated profit calculation
  let estimatedProfit = 0;
  let hasCostData = false;

  for (const item of items) {
    const product = item.inventory || item.product || {};
    const unitPrice = Number(item.unitPrice ?? product.sellPrice ?? 0);
    const qty = Number(item.quantity || 0);

    if (product.costPrice !== undefined && product.costPrice !== null) {
      hasCostData = true;
      estimatedProfit += (unitPrice - Number(product.costPrice)) * qty;
    }
  }

  function handlePrintOrPdf() {
    const previousTitle = document.title;
    document.title = formattedNumber.replace("#", "");
    window.print();
    document.title = previousTitle;
  }

  function handleCopyNumber() {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(formattedNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="inv-details-page">
      {/* Top Header (Hidden when printing) */}
      <div className="inv-details-header no-print">
        <div>
          <p className="inv-details-breadcrumb">
            Workspace / Invoices / Invoice Details
          </p>

          <div className="inv-details-title-row">
            <button
              type="button"
              className="inv-details-back-btn"
              onClick={() => navigate("/dashboard/invoices")}
              aria-label="Back to invoices"
            >
              <ArrowLeft size={18} />
            </button>

            <div>
              <h1>Invoice Details</h1>
              <p className="inv-details-subtitle">
                View transaction information.
              </p>
            </div>
          </div>
        </div>

        <div className="inv-details-actions">
          <button
            type="button"
            className="inv-details-btn-secondary"
            onClick={handlePrintOrPdf}
          >
            <Printer size={16} />
            Print
          </button>

          <button
            type="button"
            className="inv-details-btn-primary"
            onClick={handlePrintOrPdf}
          >
            <Download size={16} />
            Download PDF
          </button>
        </div>
      </div>

      {/* Printable Receipt Card */}
      <section className="inv-receipt-card">
        {/* Brand & Invoice Header */}
        <div className="inv-receipt-top">
          <div className="inv-receipt-brand">
            <div className="inv-receipt-logo">
              <img src={Logo} alt="Makhzan ERP" />
            </div>

            <div>
              <h2>Makhzan ERP</h2>
              <p>Warehouse Management System</p>
            </div>
          </div>

          <div className="inv-receipt-meta">
            <span className="inv-receipt-label">INVOICE</span>

            <div className="inv-receipt-number-row">
              <strong>{formattedNumber}</strong>

              <button
                type="button"
                className="inv-copy-btn no-print"
                onClick={handleCopyNumber}
                title="Copy invoice number"
                aria-label="Copy invoice number"
              >
                {copied ? <Check size={14} /> : <Copy size={14} />}
              </button>
            </div>

            <span className="inv-receipt-date">{formattedDate}</span>
          </div>
        </div>

        {/* Bill To & Invoice Information */}
        <div className="inv-receipt-info-grid">
          <div className="inv-bill-to">
            <span className="inv-section-kicker">BILL TO</span>

            <button
              type="button"
              className="inv-customer-link"
              onClick={() => navigate("/dashboard/customers")}
              title="View customers"
            >
              {invoice.customer?.shopName || "Unknown Customer"}
            </button>

            <ul className="inv-customer-meta">
              {invoice.customer?.contactName && (
                <li>
                  <UserRound size={14} />
                  <span>{invoice.customer.contactName}</span>
                </li>
              )}

              {invoice.customer?.phone && (
                <li>
                  <Phone size={14} />
                  <span>{invoice.customer.phone}</span>
                </li>
              )}

              {invoice.customer?.address && (
                <li>
                  <MapPin size={14} />
                  <span>{invoice.customer.address}</span>
                </li>
              )}
            </ul>
          </div>

          <div className="inv-meta-column">
            <span className="inv-section-kicker">INVOICE INFORMATION</span>

            <div className="inv-meta-item">
              <span>Created by</span>
              <strong>{creatorName}</strong>
            </div>

            <div className="inv-meta-item">
              <span>Created date</span>
              <strong>{formattedDate}</strong>
            </div>
          </div>
        </div>

        {/* Invoice Items Table */}
        <div className="inv-items-section">
          <h3>Invoice Items</h3>

          <div className="inv-table-wrapper">
            <table className="inv-items-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Unit price</th>
                  <th>Quantity</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, index) => {
                  const product = item.inventory || item.product || {};
                  const unitPrice = Number(
                    item.unitPrice ?? product.sellPrice ?? 0,
                  );
                  const qty = Number(item.quantity || 0);
                  const amount = unitPrice * qty;

                  return (
                    <tr key={item._id || product._id || index}>
                      <td>
                        <button
                          type="button"
                          className="inv-product-link"
                          onClick={() => navigate("/dashboard/inventory")}
                        >
                          {product.name || "Product"}
                        </button>
                        <div className="inv-product-sku">
                          {product.sku || "No SKU"}
                        </div>
                      </td>

                      <td>{unitPrice.toFixed(3)}</td>
                      <td>{qty}</td>
                      <td className="inv-item-amount">{amount.toFixed(3)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Currency Note & Totals */}
        <div className="inv-summary-section">
          <p className="inv-currency-note">All prices are in BHD.</p>

          <div className="inv-totals-box">
            <div className="inv-total-row">
              <span>Total products</span>
              <strong>{totalProducts}</strong>
            </div>

            <div className="inv-total-row">
              <span>Total quantity</span>
              <strong>
                {totalQuantity} {totalQuantity === 1 ? "unit" : "units"}
              </strong>
            </div>

            {isAdmin && hasCostData && (
              <div className="inv-total-row inv-profit-row no-print">
                <span>Estimated profit</span>
                <strong>{estimatedProfit.toFixed(3)} BHD</strong>
              </div>
            )}

            <div className="inv-grand-total">
              <span>TOTAL AMOUNT</span>
              <strong>{Number(invoice.totalAmount || 0).toFixed(3)} BHD</strong>
            </div>
          </div>
        </div>

        {/* Receipt Footer */}
        <footer className="inv-receipt-footer">
          <h4>Thank you for your business!</h4>
          <p>Generated by Makhzan ERP</p>
        </footer>
      </section>

      {/* Read-Only Notice (Hidden when printing) */}
      <div className="inv-readonly-notice no-print">
        <Lock size={15} />
        <span>This invoice is read-only and cannot be modified.</span>
      </div>
    </main>
  );
}

export default InvoiceDetailsPage;