import { useEffect, useState } from "react";
import {
  Users,
  Store,
  UserRound,
  Phone,
  MapPin,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import {
  getCustomers,
  addCustomer,
  updateCustomer,
  deleteCustomer,
} from "../services/customerService";

import "../styles/CustomersPage.css";

const initialForm = {
  shopName: "",
  contactName: "",
  phone: "",
  address: "",
};

const CustomersPage = ({ user }) => {
  const isAdmin = user?.role === "admin";
  const canManage = isAdmin || user?.role === "staff";

  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [modal, setModal] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const fetchCustomers = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getCustomers();

      if (!Array.isArray(data)) {
        throw new Error("Unable to load customers.");
      }

      setCustomers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const searchValue = search.trim().toLowerCase();

  const filteredCustomers = customers.filter((customer) => {
    return (
      String(customer.shopName || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(customer.contactName || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(customer.phone || "").includes(searchValue) ||
      String(customer.address || "")
        .toLowerCase()
        .includes(searchValue)
    );
  });

  const openModal = (type, customer = null) => {
    setModal(type);
    setSelectedCustomer(customer);
    setFormError("");

    if (customer) {
      setFormData({
        shopName: customer.shopName || "",
        contactName: customer.contactName || "",
        phone: customer.phone || "",
        address: customer.address || "",
      });
    } else {
      setFormData(initialForm);
    }
  };

  const closeModal = () => {
    setModal("");
    setSelectedCustomer(null);
    setFormData(initialForm);
    setFormError("");
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData({
      ...formData,
      [name]: value,
    });

    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!canManage || saving) return;

    if (!formData.shopName.trim() || !formData.phone.trim()) {
      setFormError("Shop name and phone number are required.");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      let result;

      if (modal === "edit") {
        result = await updateCustomer(selectedCustomer._id, formData);
      } else {
        result = await addCustomer(formData);
      }

      if (!result || typeof result === "string") {
        throw new Error("Unable to save customer.");
      }

      closeModal();
      await fetchCustomers();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!isAdmin || !selectedCustomer || saving) return;

    setSaving(true);
    setFormError("");

    try {
      const result = await deleteCustomer(selectedCustomer._id);

      if (!result || typeof result === "string") {
        throw new Error("Unable to delete customer.");
      }

      closeModal();
      await fetchCustomers();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="customers-page">
      <header className="customers-header">
        <div>
          <h1>Customers</h1>
          <p>Manage and organize your customer information.</p>
        </div>

        {canManage && (
          <button
            className="customers-primary-button"
            onClick={() => openModal("add")}
          >
            <Plus size={18} />
            Add Customer
          </button>
        )}
      </header>

      <section className="customers-stat-card">
        <div className="customers-stat-icon">
          <Users size={26} />
        </div>

        <div className="customers-stat-info">
          <span>Total Customers</span>
          <h2>{customers.length}</h2>
          <p>Registered customers</p>
        </div>
      </section>

      <section className="customers-table-card">
        <div className="customers-table-header">
          <div>
            <h2>All Customers</h2>
            <p>View your registered customer directory.</p>
          </div>

          <div className="customers-table-tools">
            <div className="customers-search">
              <Search size={18} />

              <input
                type="search"
                placeholder="Search customers..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search customers"
              />

              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              className="customers-refresh-button"
              onClick={fetchCustomers}
              disabled={loading}
              title="Refresh customers"
              aria-label="Refresh customers"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="customers-empty-state">
            <LoaderCircle size={32} className="customers-spinner" />
            <h3>Loading customers...</h3>
          </div>
        ) : error ? (
          <div className="customers-empty-state">
            <AlertCircle size={32} color="#dc2626" />
            <h3>Unable to load customers</h3>
            <p>{error}</p>

            <button
              className="customers-primary-button"
              onClick={fetchCustomers}
            >
              Try Again
            </button>
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="customers-empty-state">
            <div className="customers-empty-icon">
              {search ? <Search size={30} /> : <Users size={30} />}
            </div>

            <h3>{search ? "No matching customers" : "No customers yet"}</h3>

            <p>
              {search
                ? "Try searching with a different keyword."
                : "Your registered customers will appear here."}
            </p>

            {search ? (
              <button
                className="customers-secondary-button"
                onClick={() => setSearch("")}
              >
                Clear Search
              </button>
            ) : (
              canManage && (
                <button
                  className="customers-primary-button"
                  onClick={() => openModal("add")}
                >
                  <Plus size={18} />
                  Add First Customer
                </button>
              )
            )}
          </div>
        ) : (
          <div className="customers-table-wrapper">
            <table className="customers-table">
              <thead>
                <tr>
                  <th>Shop Name</th>
                  <th>Contact Name</th>
                  <th>Phone</th>
                  <th>Address</th>
                  {canManage && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => (
                  <tr key={customer._id}>
                    <td>
                      <div className="customer-name">
                        <div className="customer-avatar">
                          <Store size={20} />
                        </div>

                        <span>{customer.shopName}</span>
                      </div>
                    </td>

                    <td>
                      <div className="customer-contact">
                        <UserRound size={15} />
                        {customer.contactName || "—"}
                      </div>
                    </td>

                    <td>
                      <div className="customer-contact">
                        <Phone size={15} />
                        {customer.phone || "—"}
                      </div>
                    </td>

                    <td>
                      <div className="customer-contact customer-address">
                        <MapPin size={15} />
                        {customer.address || "—"}
                      </div>
                    </td>

                    {canManage && (
                      <td>
                        <div className="customer-actions">
                          <button
                            className="customer-edit-button"
                            onClick={() => openModal("edit", customer)}
                            title="Edit customer"
                            aria-label={`Edit ${customer.shopName}`}
                          >
                            <Pencil size={17} />
                          </button>

                          {isAdmin && (
                            <button
                              className="customer-delete-button"
                              onClick={() => openModal("delete", customer)}
                              title="Delete customer"
                              aria-label={`Delete ${customer.shopName}`}
                            >
                              <Trash2 size={17} />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <div className="customers-table-footer">
            Showing {filteredCustomers.length} of {customers.length} customers
          </div>
        )}
      </section>

      {canManage && modal && (
        <div
          className="customers-modal-overlay"
          onClick={() => !saving && closeModal()}
        >
          <section
            className="customers-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="customer-modal-title"
          >
            <div className="customers-modal-header">
              <div
                className={`customers-modal-icon ${
                  modal === "delete" ? "danger" : ""
                }`}
              >
                {modal === "delete" ? (
                  <Trash2 size={24} />
                ) : modal === "edit" ? (
                  <Pencil size={24} />
                ) : (
                  <Users size={24} />
                )}
              </div>

              <button
                className="customers-close-button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={22} />
              </button>
            </div>

            <div className="customers-modal-title">
              <h2 id="customer-modal-title">
                {modal === "delete"
                  ? "Delete Customer?"
                  : modal === "edit"
                    ? "Edit Customer"
                    : "Add Customer"}
              </h2>

              <p>
                {modal === "delete"
                  ? "This action cannot be undone."
                  : modal === "edit"
                    ? "Update the customer's information."
                    : "Enter your new customer's information."}
              </p>
            </div>

            {formError && (
              <div className="customers-form-error" role="alert">
                <AlertCircle size={18} />
                {formError}
              </div>
            )}

            {modal === "delete" ? (
              <>
                <p className="customers-delete-message">
                  Are you sure you want to delete{" "}
                  <strong>{selectedCustomer.shopName}</strong>?
                </p>

                <div className="customers-delete-warning">
                  <AlertCircle size={18} />
                  Make sure this customer is not linked to existing invoices.
                </div>

                <div className="customers-modal-footer">
                  <button
                    className="customers-secondary-button"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    className="customers-danger-button"
                    onClick={handleDelete}
                    disabled={saving}
                  >
                    {saving ? "Deleting..." : "Delete Customer"}
                  </button>
                </div>
              </>
            ) : (
              <form className="customers-form" onSubmit={handleSubmit}>
                <div className="customers-form-group">
                  <label htmlFor="customer-shop">
                    Shop Name <span>*</span>
                  </label>

                  <input
                    id="customer-shop"
                    name="shopName"
                    value={formData.shopName}
                    onChange={handleChange}
                    placeholder="Enter shop name"
                    required
                    autoFocus
                  />
                </div>

                <div className="customers-form-group">
                  <label htmlFor="customer-contact">Contact Name</label>

                  <input
                    id="customer-contact"
                    name="contactName"
                    value={formData.contactName}
                    onChange={handleChange}
                    placeholder="Enter contact name"
                  />
                </div>

                <div className="customers-form-group">
                  <label htmlFor="customer-phone">
                    Phone Number <span>*</span>
                  </label>

                  <input
                    id="customer-phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div className="customers-form-group">
                  <label htmlFor="customer-address">Address</label>

                  <textarea
                    id="customer-address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter customer address"
                    rows={3}
                  />
                </div>

                <div className="customers-modal-footer">
                  <button
                    type="button"
                    className="customers-secondary-button"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="customers-primary-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : modal === "edit"
                        ? "Save Changes"
                        : "Add Customer"}
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  );
};

export default CustomersPage;