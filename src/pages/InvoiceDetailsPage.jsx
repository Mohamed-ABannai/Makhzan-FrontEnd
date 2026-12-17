import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router";
import { jsPDF } from "jspdf";
import { autoTable } from "jspdf-autotable";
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
  const [downloading, setDownloading] = useState(false);
  const [downloadError, setDownloadError] = useState("");

  async function fetchInvoiceDetails() {
    try {
      setLoading(true);
      setError("");
      setDownloadError("");
      setInvoiceNumber(1);

      const invoiceData = await getInvoice(id);
      const allInvoicesData = await getInvoices();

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

  function handlePrint() {
    const previousTitle = document.title;
    document.title = formattedNumber.replace("#", "");

    try {
      window.print();
    } finally {
      document.title = previousTitle;
    }
  }

  async function handleDownloadPdf() {
    if (downloading) return;

    setDownloading(true);
    setDownloadError("");

    try {
      async function imageToPng(src, size) {
        const image = new Image();
        image.src = src;
        await image.decode();

        const canvas = document.createElement("canvas");
        canvas.width = size;
        canvas.height = size;

        const scale = Math.min(size / image.width, size / image.height);
        const width = image.width * scale;
        const height = image.height * scale;

        canvas.getContext("2d").drawImage(
          image,
          (size - width) / 2,
          (size - height) / 2,
          width,
          height,
        );

        return canvas.toDataURL("image/png");
      }

      const doc = new jsPDF({
        orientation: "portrait",
        unit: "mm",
        format: "a4",
        compress: true,
        putOnlyUsedFonts: true,
      });

      const purple = "#4a2e7f";
      const lightPurple = "#eee8f7";
      const dark = "#211a30";
      const muted = "#81798e";
      const border = "#e5e7eb";
      const left = 15;
      const right = 195;

      function write(value, x, y, size = 10, color = dark, bold = false, align = "left") {
        doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setFontSize(size);
        doc.setTextColor(color);
        doc.text(String(value), x, y, { align });
      }

      function divider(y) {
        doc.setDrawColor(border);
        doc.setLineWidth(0.2);
        doc.line(left, y, right, y);
      }

      function wrap(value, width, size, bold = false) {
        doc.setFont("helvetica", bold ? "bold" : "normal");
        doc.setFontSize(size);
        return doc.splitTextToSize(String(value), width);
      }

      doc.setProperties({
        title: formattedNumber.replace("#", ""),
        author: "Makhzan ERP",
      });

      doc.setFillColor(purple);
      doc.rect(left, 15, 180, 1, "F");

      doc.setFillColor(lightPurple);
      doc.roundedRect(left, 21, 15, 15, 3, 3, "F");

      const logo = await imageToPng(Logo, 240);
      doc.addImage(logo, "PNG", left, 21, 15, 15);

      write("Makhzan ERP", 34, 28, 16, purple, true);
      write("Warehouse Management System", 34, 33.3, 9, muted);
      write("INVOICE", right, 28, 18, dark, true, "right");
      write(formattedNumber, right, 34.4, 10.5, purple, true, "right");
      write(formattedDate, right, 39.2, 9, muted, false, "right");

      divider(45);

      write("BILL TO", left, 53, 8.2, muted, true);
      write("INVOICE INFORMATION", 135, 53, 8.2, muted, true);

      const customer = invoice.customer || {};
      const customerName = wrap(customer.shopName || "Unknown Customer", 112, 13.5, true);

      let customerY = 60.3;

      for (const line of customerName) {
        write(line, left, customerY, 13.5, dark, true);
        customerY += 5.5;
      }

      customerY += 2.2;

      const details = [
        customer.contactName,
        customer.phone,
        customer.address,
      ].filter(Boolean);

      const icons = document.querySelectorAll(".inv-customer-meta svg");

      for (let index = 0; index < details.length; index++) {
        const svg = icons[index];

        if (svg) {
          const icon = svg.cloneNode(true);
          icon.setAttribute("xmlns", "http://www.w3.org/2000/svg");
          icon.setAttribute("stroke", muted);
          const iconUrl = "data:image/svg+xml;charset=utf-8," +
            encodeURIComponent(new XMLSerializer().serializeToString(icon));

          try {
            const iconPng = await imageToPng(iconUrl, 64);
            doc.addImage(iconPng, "PNG", left, customerY - 2.8, 3.6, 3.6);
          } catch (err) {
            console.warn("Unable to export customer icon:", err);
          }
        }

        for (const line of wrap(details[index], 105, 9.8)) {
          write(line, left + 5.8, customerY, 9.8, muted);
          customerY += 4;
        }

        customerY += 2.1;
      }

      write("Created by", 135, 59.5, 9, muted);

      let infoY = 64.6;

      for (const line of wrap(creatorName, 60, 10.5, true)) {
        write(line, 135, infoY, 10.5, dark, true);
        infoY += 4.5;
      }

      write("Created date", 135, infoY + 2.3, 9, muted);
      write(formattedDate, 135, infoY + 7.4, 10.5, dark, true);

      let infoBottom = Math.max(customerY, infoY + 13.5, 82.5);
      divider(infoBottom);

      let tableY = infoBottom + 13;

      if (tableY > 258) {
        doc.addPage();
        tableY = 23;
      }

      write("Invoice Items", left, tableY - 4.3, 12, dark, true);

      const rows = items.map((item) => {
        const product = item.inventory || item.product || {};
        const price = Number(item.unitPrice ?? product.sellPrice ?? 0);
        const quantity = Number(item.quantity || 0);

        return {
          name: wrap(product.name || "Product", 76.8, 10, true),
          sku: wrap(product.sku || "No SKU", 76.8, 8.5),
          price: price.toFixed(3),
          quantity: String(quantity),
          amount: (price * quantity).toFixed(3),
        };
      });

      autoTable(doc, {
        startY: tableY,
        margin: { top: 15, right: 15, bottom: 15, left: 15 },
        theme: "plain",
        head: [["Product", "Unit price", "Quantity", "Amount"]],
        body: rows.map((row) => [
          [...row.name, ...row.sku].join("\n"),
          row.price,
          row.quantity,
          row.amount,
        ]),
        styles: {
          font: "helvetica",
          fontSize: 10,
          textColor: dark,
          cellPadding: { top: 2.5, right: 3, bottom: 2.5, left: 3 },
          valign: "middle",
          overflow: "linebreak",
        },
        headStyles: {
          fillColor: false,
          textColor: "#ffffff",
          fontStyle: "bold",
          minCellHeight: 9,
        },
        columnStyles: {
          0: { cellWidth: 82.8 },
          1: { cellWidth: 32.4, halign: "right" },
          2: { cellWidth: 25.2, halign: "center" },
          3: { cellWidth: 39.6, halign: "right" },
        },
        showHead: "everyPage",
        rowPageBreak: "avoid",

        didParseCell({ cell, column, row, section }) {
          if (section === "head") {
            if (column.index === 2) cell.styles.halign = "center";
            if (column.index === 1 || column.index === 3) {
              cell.styles.halign = "right";
            }
            return;
          }

          cell.styles.fillColor = row.index % 2 === 0 ? "#ffffff" : "#faf8fd";
          cell.styles.lineWidth = { bottom: 0.2 };
          cell.styles.lineColor = "#f0edf4";

          if (column.index === 3) cell.styles.fontStyle = "bold";

          if (column.index === 0) {
            const product = rows[row.index];
            const height = 5.5 + product.name.length * 4 + product.sku.length * 3.4;

            if (height <= 250) {
              cell.text = [""];
              cell.styles.minCellHeight = Math.max(12.9, height);
            }
          }
        },

        willDrawCell({ cell, column, section }) {
          if (section === "head" && column.index === 0) {
            doc.setFillColor(purple);
            doc.roundedRect(cell.x, cell.y, 180, cell.height, 1.8, 1.8, "F");
          }
        },

        didDrawCell({ cell, column, row, section }) {
          if (section !== "body" || column.index !== 0) return;
          if (row.index < 0 || !rows[row.index] || cell.text.join("") !== "") return;

          const product = rows[row.index];
          let y = cell.y + 5.6;

          for (const line of product.name) {
            write(line, cell.x + 3, y, 10, dark, true);
            y += 4;
          }

          for (const line of product.sku) {
            write(line, cell.x + 3, y, 8.5, "#746b81");
            y += 3.4;
          }
        },
      });

      let y = doc.lastAutoTable.finalY + 8;

      if (y + 53 > 282) {
        doc.addPage();
        y = 23;
      }

      write("All prices are in BHD.", left, y, 9.8, muted);
      write("Total products", 112, y, 10.5, muted);
      write(totalProducts, right, y, 10.5, dark, true, "right");

      write("Total quantity", 112, y + 7.5, 10.5, muted);
      write(
        `${totalQuantity} ${totalQuantity === 1 ? "unit" : "units"}`,
        right,
        y + 7.5,
        10.5,
        dark,
        true,
        "right",
      );

      doc.setFillColor(lightPurple);
      doc.roundedRect(112, y + 12.2, 83, 21, 2, 2, "F");
      write("TOTAL AMOUNT", 116, y + 18.7, 8.2, purple, true);
      write(`${Number(invoice.totalAmount || 0).toFixed(3)} BHD`, 116, y + 27.5, 18, purple, true);

      divider(y + 39);
      write("Thank you for your business!", 105, y + 46.8, 11.2, dark, true, "center");
      write("Generated by Makhzan ERP", 105, y + 51.6, 9, muted, false, "center");

      doc.save(`${formattedNumber.replace("#", "")}.pdf`);
    } catch (err) {
      console.error("PDF download failed:", err);
      setDownloadError("Unable to download invoice. Please try again.");
    } finally {
      setDownloading(false);
    }
  }

  function handleCopyNumber() {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(formattedNumber);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <main className="inv-details-page">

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
            onClick={handlePrint}
          >
            <Printer size={16} />
            Print
          </button>

          <button
            type="button"
            className="inv-details-btn-primary"
            onClick={handleDownloadPdf}
            disabled={downloading}
          >
            {downloading ? (
              <LoaderCircle size={16} className="inv-details-spinner" />
            ) : (
              <Download size={16} />
            )}
            {downloading ? "Downloading..." : "Download PDF"}
          </button>
        </div>
      </div>

      {downloadError && (
        <p className="inv-download-error no-print" role="alert">
          {downloadError}
        </p>
      )}

      <section className="inv-receipt-card">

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

        <footer className="inv-receipt-footer">
          <h4>Thank you for your business!</h4>
          <p>Generated by Makhzan ERP</p>
        </footer>
      </section>

      <div className="inv-readonly-notice no-print">
        <Lock size={15} />
        <span>This invoice is read-only and cannot be modified.</span>
      </div>
    </main>
  );
}

export default InvoiceDetailsPage;
