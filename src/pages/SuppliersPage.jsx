import { useEffect, useState } from "react";
import {
  Truck,
  Plus,
  Search,
  Pencil,
  Trash2,
  Phone,
  Mail,
  MapPin,
  X,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  getSuppliers,
  addSupplier,
  updateSuppliers,
  deleteSupplier,
} from "../services/supplierService";

import "../styles/SuppliersPage.css";

const initialForm = {
  name: "",
  phone: "",
  email: "",
  address: "",
};

const SuppliersPage = ({ user }) => {
  const isAdmin = user?.role === "admin";

  const [suppliers, setSuppliers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [modal, setModal] = useState("");
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [formData, setFormData] = useState(initialForm);

  const fetchSuppliers = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getSuppliers();

      if (!Array.isArray(data)) {
        throw new Error(data || "Unable to load suppliers.");
      }

      setSuppliers(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const filteredSuppliers = suppliers.filter((supplier) => {
    const value = search.trim().toLowerCase();

    return [
      supplier.name,
      supplier.phone,
      supplier.email,
      supplier.address,
    ].some((field) =>
      String(field || "")
        .toLowerCase()
        .includes(value),
    );
  });

  const openModal = (type, supplier = null) => {
    setModal(type);
    setSelectedSupplier(supplier);
    setFormError("");

    setFormData(
      supplier
        ? {
            name: supplier.name || "",
            phone: supplier.phone || "",
            email: supplier.email || "",
            address: supplier.address || "",
          }
        : initialForm,
    );
  };

  const closeModal = () => {
    setModal("");
    setSelectedSupplier(null);
    setFormData(initialForm);
    setFormError("");
  };

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });

    setFormError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isAdmin || saving) return;

    if (!formData.name.trim() || !formData.phone.trim()) {
      setFormError("Supplier name and phone are required.");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      let result;

      if (modal === "edit") {
        result = await updateSuppliers(selectedSupplier._id, formData);
      } else {
        result = await addSupplier(formData);
      }

      if (!result || typeof result === "string") {
        throw new Error(result || "Unable to save supplier.");
      }

      closeModal();
      await fetchSuppliers();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!isAdmin || !selectedSupplier || saving) return;

    setSaving(true);
    setFormError("");

    try {
      const result = await deleteSupplier(selectedSupplier._id);

      if (!result || typeof result === "string") {
        throw new Error(result || "Unable to delete supplier.");
      }

      closeModal();
      await fetchSuppliers();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <main className="suppliers-page">
      <header className="suppliers-header">
        <div>
          <h1>Suppliers</h1>
          <p>Manage and organize your supplier information.</p>
        </div>

        {isAdmin && (
          <button
            className="suppliers-primary-button"
            onClick={() => openModal("add")}
          >
            <Plus size={18} />
            Add Supplier
          </button>
        )}
      </header>

      <section className="suppliers-stat-card">
        <div className="suppliers-stat-icon">
          <Truck size={25} />
        </div>

        <div className="suppliers-stat-info">
          <span>Total Suppliers</span>
          <h2>{suppliers.length}</h2>
          <p>Registered suppliers</p>
        </div>
      </section>

      <section className="suppliers-table-card">
        <div className="suppliers-table-header">
          <div>
            <h2>All Suppliers</h2>
            <p>View your registered supplier directory.</p>
          </div>

          <div className="suppliers-table-tools">
            <div className="suppliers-search">
              <Search size={18} />

              <input
                type="search"
                placeholder="Search suppliers..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search suppliers"
              />

              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              className="suppliers-refresh-button"
              onClick={fetchSuppliers}
              disabled={loading}
              title="Refresh suppliers"
              aria-label="Refresh suppliers"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="suppliers-empty-state">
            <LoaderCircle size={32} className="suppliers-spinner" />
            <h3>Loading suppliers...</h3>
          </div>
        ) : error ? (
          <div className="suppliers-empty-state">
            <AlertCircle size={32} color="#dc2626" />
            <h3>Unable to load suppliers</h3>
            <p>{error}</p>

            <button
              className="suppliers-primary-button"
              onClick={fetchSuppliers}
            >
              Try Again
            </button>
          </div>
        ) : filteredSuppliers.length === 0 ? (
          <div className="suppliers-empty-state">
            <div className="suppliers-empty-icon">
              {search ? <Search size={30} /> : <Truck size={30} />}
            </div>

            <h3>{search ? "No matching suppliers" : "No suppliers yet"}</h3>

            <p>
              {search
                ? "Try searching with a different keyword."
                : "Your registered suppliers will appear here."}
            </p>

            {search ? (
              <button
                className="suppliers-secondary-button"
                onClick={() => setSearch("")}
              >
                Clear Search
              </button>
            ) : (
              isAdmin && (
                <button
                  className="suppliers-primary-button"
                  onClick={() => openModal("add")}
                >
                  <Plus size={18} />
                  Add First Supplier
                </button>
              )
            )}
          </div>
        ) : (
          <div className="suppliers-table-wrapper">
            <table className="suppliers-table">
              <thead>
                <tr>
                  <th>Supplier Name</th>
                  <th>Phone</th>
                  <th>Email</th>
                  <th>Address</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>

              <tbody>
                {filteredSuppliers.map((supplier) => (
                  <tr key={supplier._id}>
                    <td>
                      <div className="supplier-name">
                        <div className="supplier-avatar">
                          <Truck size={20} />
                        </div>

                        <span>{supplier.name}</span>
                      </div>
                    </td>

                    <td>
                      <div className="supplier-contact">
                        <Phone size={15} />
                        {supplier.phone || "—"}
                      </div>
                    </td>

                    <td>
                      <div className="supplier-contact">
                        <Mail size={15} />
                        {supplier.email || "—"}
                      </div>
                    </td>

                    <td>
                      <div className="supplier-contact supplier-address">
                        <MapPin size={15} />
                        {supplier.address || "—"}
                      </div>
                    </td>

                    {isAdmin && (
                      <td>
                        <div className="supplier-actions">
                          <button
                            className="supplier-edit-button"
                            onClick={() => openModal("edit", supplier)}
                            title="Edit supplier"
                            aria-label={`Edit ${supplier.name}`}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="supplier-delete-button"
                            onClick={() => openModal("delete", supplier)}
                            title="Delete supplier"
                            aria-label={`Delete ${supplier.name}`}
                          >
                            <Trash2 size={17} />
                          </button>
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
          <div className="suppliers-table-footer">
            Showing {filteredSuppliers.length} of {suppliers.length} suppliers
          </div>
        )}
      </section>

      {isAdmin && modal && (
        <div
          className="suppliers-modal-overlay"
          onClick={() => !saving && closeModal()}
        >
          <section
            className="suppliers-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="supplier-modal-title"
          >
            <div className="suppliers-modal-header">
              <div
                className={`suppliers-modal-icon ${
                  modal === "delete" ? "danger" : ""
                }`}
              >
                {modal === "delete" ? (
                  <Trash2 size={24} />
                ) : modal === "edit" ? (
                  <Pencil size={24} />
                ) : (
                  <Truck size={24} />
                )}
              </div>

              <button
                className="suppliers-close-button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={22} />
              </button>
            </div>

            <div className="suppliers-modal-title">
              <h2 id="supplier-modal-title">
                {modal === "delete"
                  ? "Delete Supplier?"
                  : modal === "edit"
                    ? "Edit Supplier"
                    : "Add Supplier"}
              </h2>

              <p>
                {modal === "delete"
                  ? "This action cannot be undone."
                  : modal === "edit"
                    ? "Update the supplier's information."
                    : "Enter your new supplier's information."}
              </p>
            </div>

            {formError && (
              <div className="suppliers-form-error" role="alert">
                <AlertCircle size={18} />
                {formError}
              </div>
            )}

            {modal === "delete" ? (
              <>
                <p className="suppliers-delete-message">
                  Are you sure you want to delete{" "}
                  <strong>{selectedSupplier.name}</strong>?
                </p>

                <div className="suppliers-delete-warning">
                  <AlertCircle size={18} />
                  Make sure this supplier is not linked to existing inventory
                  products.
                </div>

                <div className="suppliers-modal-footer">
                  <button
                    className="suppliers-secondary-button"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    className="suppliers-danger-button"
                    onClick={handleDelete}
                    disabled={saving}
                  >
                    {saving ? "Deleting..." : "Delete Supplier"}
                  </button>
                </div>
              </>
            ) : (
              <form className="suppliers-form" onSubmit={handleSubmit}>
                <div className="suppliers-form-group">
                  <label htmlFor="supplier-name">
                    Supplier Name <span>*</span>
                  </label>

                  <input
                    id="supplier-name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Enter supplier name"
                    required
                    autoFocus
                  />
                </div>

                <div className="suppliers-form-group">
                  <label htmlFor="supplier-phone">
                    Phone Number <span>*</span>
                  </label>

                  <input
                    id="supplier-phone"
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    required
                  />
                </div>

                <div className="suppliers-form-group">
                  <label htmlFor="supplier-email">Email Address</label>

                  <input
                    id="supplier-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                  />
                </div>

                <div className="suppliers-form-group">
                  <label htmlFor="supplier-address">Address</label>

                  <textarea
                    id="supplier-address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="Enter supplier address"
                    rows={3}
                  />
                </div>

                <div className="suppliers-modal-footer">
                  <button
                    type="button"
                    className="suppliers-secondary-button"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="suppliers-primary-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : modal === "edit"
                        ? "Save Changes"
                        : "Add Supplier"}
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

export default SuppliersPage;