import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import {
  ArrowLeft,
  UserRound,
  UserRoundPlus,
  Package,
  Search,
  Plus,
  Minus,
  ShoppingCart,
  Trash2,
  Info,
  CircleCheck,
  X,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import { getCustomers, addCustomer } from "../services/customerService";
import {
  getInventory,
  getInventoryImageUrl,
} from "../services/inventoryService";
import { createInvoice } from "../services/invoiceService";
import "../styles/CreateInvoicePage.css";

function ProductThumb({ productId, alt }) {
  const [hasError, setHasError] = useState(false);

  if (!productId || hasError) {
    return (
      <div className="create-inv-product-icon">
        <Package size={17} />
      </div>
    );
  }

  return (
    <img
      src={getInventoryImageUrl(productId)}
      alt={alt}
      className="create-inv-product-thumb"
      onError={() => setHasError(true)}
    />
  );
}

function CreateInvoicePage() {
  const navigate = useNavigate();

  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Invoice form state
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [cart, setCart] = useState([]);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Quick Add Customer modal state
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [customerForm, setCustomerForm] = useState({
    shopName: "",
    contactName: "",
    phone: "",
    address: "",
  });
  const [customerFormError, setCustomerFormError] = useState("");
  const [savingCustomer, setSavingCustomer] = useState(false);

  async function fetchInitialData() {
    try {
      setLoading(true);
      setError("");

      const [customersData, inventoryData] = await Promise.all([
        getCustomers(),
        getInventory(),
      ]);

      if (typeof customersData === "string") {
        setError(customersData);
        return;
      }

      if (typeof inventoryData === "string") {
        setError(inventoryData);
        return;
      }

      setCustomers(customersData);
      setProducts(inventoryData);
    } catch (err) {
      setError("Unable to load customers and products.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInitialData();
  }, []);

  const selectedCustomer =
    customers.find((customer) => customer._id === selectedCustomerId) || null;

  function getCartItem(productId) {
    return cart.find((item) => item.product._id === productId) || null;
  }

  function handleAddProduct(product) {
    const availableStock = Number(product.quantity || 0);
    if (availableStock <= 0) return;

    setSubmitError("");

    const existing = getCartItem(product._id);
    if (existing) {
      if (existing.quantity >= availableStock) return;

      setCart(
        cart.map((item) =>
          item.product._id === product._id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        ),
      );
    } else {
      setCart([...cart, { product, quantity: 1 }]);
    }
  }

  function handleUpdateQuantity(productId, newQuantity) {
    const item = getCartItem(productId);
    if (!item) return;

    const maxStock = Number(item.product.quantity || 0);
    const parsed = Number(newQuantity);

    if (Number.isNaN(parsed) || parsed < 1) {
      setCart(
        cart.map((entry) =>
          entry.product._id === productId ? { ...entry, quantity: 1 } : entry,
        ),
      );
      return;
    }

    const clamped = Math.min(Math.floor(parsed), maxStock);
    setCart(
      cart.map((entry) =>
        entry.product._id === productId
          ? { ...entry, quantity: clamped }
          : entry,
      ),
    );
  }

  function handleRemoveItem(productId) {
    setCart(cart.filter((item) => item.product._id !== productId));
  }

  async function handleCreateInvoice(event) {
    event.preventDefault();

    if (!selectedCustomerId) {
      setSubmitError("Please select a customer before creating the invoice.");
      return;
    }

    if (cart.length === 0) {
      setSubmitError("Please add at least one product to the invoice.");
      return;
    }

    try {
      setSubmitting(true);
      setSubmitError("");

      const payload = {
        customer: selectedCustomerId,
        items: cart.map((item) => ({
          product: item.product._id,
          quantity: item.quantity,
          price: Number(item.product.sellPrice || 0),
        })),
      };

      const result = await createInvoice(payload);

      if (typeof result === "string") {
        setSubmitError(result);
        return;
      }

      navigate("/dashboard/invoices");
    } catch (err) {
      setSubmitError("Unable to create invoice.");
    } finally {
      setSubmitting(false);
    }
  }

  // Quick Add Customer Handlers
  function openCustomerModal() {
    setCustomerForm({
      shopName: "",
      contactName: "",
      phone: "",
      address: "",
    });
    setCustomerFormError("");
    setIsCustomerModalOpen(true);
  }

  function closeCustomerModal() {
    setIsCustomerModalOpen(false);
    setCustomerFormError("");
  }

  function handleCustomerFieldChange(event) {
    const { name, value } = event.target;
    setCustomerForm({
      ...customerForm,
      [name]: value,
    });
  }

  async function handleSaveNewCustomer(event) {
    event.preventDefault();

    if (!customerForm.shopName.trim() || !customerForm.phone.trim()) {
      setCustomerFormError("Shop name and phone number are required.");
      return;
    }

    try {
      setSavingCustomer(true);
      setCustomerFormError("");

      const created = await addCustomer({
        shopName: customerForm.shopName.trim(),
        contactName: customerForm.contactName.trim(),
        phone: customerForm.phone.trim(),
        address: customerForm.address.trim(),
      });

      if (!created || typeof created === "string") {
        setCustomerFormError(created || "Unable to add customer.");
        return;
      }

      setCustomers([...customers, created]);
      setSelectedCustomerId(created._id);
      setSubmitError("");
      closeCustomerModal();
    } catch (err) {
      setCustomerFormError("Unable to add customer.");
    } finally {
      setSavingCustomer(false);
    }
  }

  if (loading) {
    return (
      <div className="create-inv-state">
        <LoaderCircle size={36} className="create-inv-spinner" />
        <h3>Loading invoice builder</h3>
        <p>Fetching customers and warehouse stock...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="create-inv-state create-inv-error-state">
        <AlertCircle size={38} />
        <h3>Unable to load page</h3>
        <p>{error}</p>
        <button
          type="button"
          className="create-inv-btn-primary"
          onClick={fetchInitialData}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  const query = productSearch.toLowerCase().trim();
  const filteredProducts = products.filter((product) => {
    const name = (product.name || "").toLowerCase();
    const sku = (product.sku || "").toLowerCase();
    return name.includes(query) || sku.includes(query);
  });

  const totalProducts = cart.length;
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalAmount = cart.reduce(
    (sum, item) => sum + Number(item.product.sellPrice || 0) * item.quantity,
    0,
  );

  return (
    <main className="create-inv-page">
      {/* Header */}
      <div className="create-inv-header">
        <p className="create-inv-breadcrumb">
          Workspace / Invoices / Create Invoice
        </p>

        <div className="create-inv-title-row">
          <button
            type="button"
            className="create-inv-back-btn"
            onClick={() => navigate("/dashboard/invoices")}
            aria-label="Back to invoices"
          >
            <ArrowLeft size={18} />
          </button>

          <div>
            <h1>Create Invoice</h1>
            <p className="create-inv-subtitle">
              Create a new sales transaction.
            </p>
          </div>
        </div>
      </div>

      {submitError && (
        <div className="create-inv-alert-error" role="alert">
          <AlertCircle size={18} />
          <span>{submitError}</span>
        </div>
      )}

      <form className="create-inv-form" onSubmit={handleCreateInvoice}>
        {/* 1. Customer Information */}
        <section className="create-inv-card">
          <div className="create-inv-section-title">
            <UserRound size={18} />
            <h3>Customer Information</h3>
          </div>

          <div className="create-inv-label-row">
            <label htmlFor="invoice-customer">Select customer *</label>

            <button
              type="button"
              className="create-inv-inline-link"
              onClick={openCustomerModal}
            >
              <UserRoundPlus size={14} />+ Add new customer
            </button>
          </div>

          <select
            id="invoice-customer"
            className="create-inv-select"
            value={selectedCustomerId}
            onChange={(event) => {
              setSelectedCustomerId(event.target.value);
              setSubmitError("");
            }}
          >
            <option value="">Choose a customer...</option>
            {customers.map((customer) => (
              <option key={customer._id} value={customer._id}>
                {customer.shopName}
              </option>
            ))}
          </select>

          {selectedCustomer && (
            <div className="create-inv-customer-box">
              <div>
                <span>Contact person</span>
                <strong>{selectedCustomer.contactName || "—"}</strong>
              </div>

              <div>
                <span>Address</span>
                <strong>{selectedCustomer.address || "—"}</strong>
              </div>
            </div>
          )}
        </section>

        {/* 2. Select Products */}
        <section className="create-inv-card">
          <div className="create-inv-section-title">
            <Package size={18} />
            <h3>Select Products</h3>
          </div>

          <div className="create-inv-search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search product name or SKU..."
              value={productSearch}
              onChange={(event) => setProductSearch(event.target.value)}
            />
          </div>

          <div className="create-inv-product-list">
            {filteredProducts.length > 0 ? (
              filteredProducts.map((product) => {
                const stock = Number(product.quantity || 0);
                const minStock =
                  product.minStock !== undefined ? Number(product.minStock) : 10;
                const isOutOfStock = stock <= 0;
                const isLowStock = !isOutOfStock && stock <= minStock;
                const cartItem = getCartItem(product._id);
                const maxReached = cartItem && cartItem.quantity >= stock;

                return (
                  <div className="create-inv-product-row" key={product._id}>
                    <div className="create-inv-product-info">
                      <ProductThumb
                        productId={product._id}
                        alt={product.name}
                      />

                      <div>
                        <div className="create-inv-product-name">
                          {product.name}
                        </div>
                        <div className="create-inv-product-sku">
                          {product.sku || "No SKU"}
                        </div>
                        <div
                          className={`create-inv-product-stock ${
                            isOutOfStock ? "out" : isLowStock ? "low" : "in"
                          }`}
                        >
                          {isOutOfStock
                            ? "Out of stock"
                            : `${stock} available`}
                        </div>
                      </div>
                    </div>

                    <div className="create-inv-product-right">
                      {cartItem && (
                        <span className="create-inv-added-badge">
                          Added ({cartItem.quantity})
                        </span>
                      )}

                      <span className="create-inv-product-price">
                        {Number(product.sellPrice || 0).toFixed(3)} BHD
                      </span>

                      <button
                        type="button"
                        className="create-inv-add-btn"
                        disabled={isOutOfStock || maxReached}
                        onClick={() => handleAddProduct(product)}
                      >
                        <Plus size={14} />
                        Add
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="create-inv-empty">No matching products found.</p>
            )}
          </div>
        </section>

        {/* 3. Invoice Items */}
        <section className="create-inv-card">
          <div className="create-inv-items-header">
            <div className="create-inv-section-title">
              <ShoppingCart size={18} />
              <h3>Invoice Items</h3>
            </div>

            <span className="create-inv-items-count">
              {totalProducts} {totalProducts === 1 ? "product" : "products"}
            </span>
          </div>

          {cart.length > 0 ? (
            <div className="create-inv-table-wrapper">
              <table className="create-inv-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Unit price</th>
                    <th>Quantity</th>
                    <th>Total</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {cart.map(({ product, quantity }) => {
                    const maxStock = Number(product.quantity || 0);
                    const lineTotal =
                      Number(product.sellPrice || 0) * quantity;

                    return (
                      <tr key={product._id}>
                        <td>
                          <div className="create-inv-item-name">
                            {product.name}
                          </div>
                          <div className="create-inv-item-sku">
                            {product.sku || "No SKU"}
                          </div>
                        </td>

                        <td>{Number(product.sellPrice || 0).toFixed(3)}</td>

                        <td>
                          <div className="create-inv-qty-controls">
                            <button
                              type="button"
                              className="create-inv-qty-btn"
                              disabled={quantity <= 1}
                              onClick={() =>
                                handleUpdateQuantity(product._id, quantity - 1)
                              }
                              aria-label="Decrease quantity"
                            >
                              <Minus size={14} />
                            </button>

                            <input
                              type="number"
                              className="create-inv-qty-input"
                              min="1"
                              max={maxStock}
                              value={quantity}
                              onChange={(event) =>
                                handleUpdateQuantity(
                                  product._id,
                                  event.target.value,
                                )
                              }
                              aria-label={`Quantity for ${product.name}`}
                            />

                            <button
                              type="button"
                              className="create-inv-qty-btn"
                              disabled={quantity >= maxStock}
                              onClick={() =>
                                handleUpdateQuantity(product._id, quantity + 1)
                              }
                              aria-label="Increase quantity"
                            >
                              <Plus size={14} />
                            </button>
                          </div>
                        </td>

                        <td className="create-inv-line-total">
                          {lineTotal.toFixed(3)}
                        </td>

                        <td>
                          <button
                            type="button"
                            className="create-inv-remove-btn"
                            onClick={() => handleRemoveItem(product._id)}
                            aria-label={`Remove ${product.name}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="create-inv-empty">
              No products added yet. Select items above to build the invoice.
            </p>
          )}
        </section>

        {/* 4. Invoice Summary */}
        <section className="create-inv-card">
          <h3 className="create-inv-summary-heading">Invoice Summary</h3>

          <div className="create-inv-summary-row">
            <span>Total products</span>
            <strong>{totalProducts}</strong>
          </div>

          <div className="create-inv-summary-row">
            <span>Total quantity</span>
            <strong>
              {totalQuantity} {totalQuantity === 1 ? "unit" : "units"}
            </strong>
          </div>

          <div className="create-inv-total-banner">
            <span>Total Amount</span>
            <strong>{totalAmount.toFixed(3)} BHD</strong>
          </div>

          <div className="create-inv-stock-note">
            <Info size={16} />
            <span>
              Stock quantities will be automatically updated when the invoice is
              created.
            </span>
          </div>

          <button
            type="submit"
            className="create-inv-submit-btn"
            disabled={submitting}
          >
            <CircleCheck size={18} />
            {submitting ? "Creating Invoice..." : "Create Invoice"}
          </button>
        </section>
      </form>

      {/* Quick Add Customer Modal */}
      {isCustomerModalOpen && (
        <div
          className="create-inv-modal-overlay"
          onClick={() => !savingCustomer && closeCustomerModal()}
        >
          <div
            className="create-inv-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="create-inv-modal-header">
              <h3>Add New Customer</h3>
              <button
                type="button"
                className="create-inv-modal-close"
                onClick={closeCustomerModal}
                disabled={savingCustomer}
              >
                <X size={18} />
              </button>
            </div>

            {customerFormError && (
              <p className="create-inv-modal-error">{customerFormError}</p>
            )}

            <form
              className="create-inv-modal-form"
              onSubmit={handleSaveNewCustomer}
            >
              <div className="create-inv-form-group">
                <label htmlFor="quick-shop">Shop Name *</label>
                <input
                  id="quick-shop"
                  type="text"
                  name="shopName"
                  placeholder="Enter shop name"
                  value={customerForm.shopName}
                  onChange={handleCustomerFieldChange}
                  required
                />
              </div>

              <div className="create-inv-form-group">
                <label htmlFor="quick-contact">Contact Person</label>
                <input
                  id="quick-contact"
                  type="text"
                  name="contactName"
                  placeholder="Enter contact name"
                  value={customerForm.contactName}
                  onChange={handleCustomerFieldChange}
                />
              </div>

              <div className="create-inv-form-group">
                <label htmlFor="quick-phone">Phone Number *</label>
                <input
                  id="quick-phone"
                  type="tel"
                  name="phone"
                  placeholder="Enter phone number"
                  value={customerForm.phone}
                  onChange={handleCustomerFieldChange}
                  required
                />
              </div>

              <div className="create-inv-form-group">
                <label htmlFor="quick-address">Address</label>
                <input
                  id="quick-address"
                  type="text"
                  name="address"
                  placeholder="Enter address"
                  value={customerForm.address}
                  onChange={handleCustomerFieldChange}
                />
              </div>

              <div className="create-inv-modal-actions">
                <button
                  type="button"
                  className="create-inv-btn-secondary"
                  onClick={closeCustomerModal}
                  disabled={savingCustomer}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="create-inv-btn-primary"
                  disabled={savingCustomer}
                >
                  {savingCustomer ? "Adding..." : "Add Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default CreateInvoicePage;