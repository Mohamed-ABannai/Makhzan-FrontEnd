import { useEffect, useState } from "react";
import {
  Plus,
  Layers,
  Search,
  SquarePen,
  Trash2,
  X,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../services/categoryService";
import "../styles/CategoriesPage.css";

function CategoriesPage({ user }) {
  const isAdmin = user && user.role === "admin";

  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    description: "",
  });
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function fetchCategories() {
    try {
      setLoading(true);
      setError("");

      const data = await getCategories();

      if (typeof data === "string") {
        setError(data);
        return;
      }

      setCategories(data);
    } catch (err) {
      setError("Unable to load categories.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  function openAddModal() {
    setEditingCategory(null);
    setFormData({
      name: "",
      code: "",
      description: "",
    });
    setFormError("");
    setIsModalOpen(true);
  }

  function openEditModal(category) {
    setEditingCategory(category);
    setFormData({
      name: category.name || "",
      code: category.code || "",
      description: category.description || "",
    });
    setFormError("");
    setIsModalOpen(true);
  }

  function closeModal() {
    setIsModalOpen(false);
    setEditingCategory(null);
    setFormError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.name.trim()) {
      setFormError("Category name is required.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");

      const payload = {
        name: formData.name.trim(),
        code: formData.code.trim(),
        description: formData.description.trim(),
      };

      let result;
      if (editingCategory) {
        result = await updateCategory(editingCategory._id, payload);
      } else {
        result = await createCategory(payload);
      }

      if (typeof result === "string") {
        setFormError(result);
        return;
      }

      closeModal();
      fetchCategories();
    } catch (err) {
      setFormError("Unable to save category.");
    } finally {
      setSubmitting(false);
    }
  }

  function openDeleteModal(category) {
    setCategoryToDelete(category);
    setDeleteError("");
  }

  function closeDeleteModal() {
    setCategoryToDelete(null);
    setDeleteError("");
  }

  async function handleConfirmDelete() {
    if (!categoryToDelete) return;

    try {
      setDeleting(true);
      setDeleteError("");

      const result = await deleteCategory(categoryToDelete._id);

      if (typeof result === "string") {
        setDeleteError(result);
        return;
      }

      closeDeleteModal();
      fetchCategories();
    } catch (err) {
      setDeleteError("Unable to delete category.");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="categories-state">
        <LoaderCircle size={36} className="categories-spinner" />
        <h3>Loading categories</h3>
        <p>Fetching product categories...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="categories-state categories-error-state">
        <AlertCircle size={38} />
        <h3>Unable to load categories</h3>
        <p>{error}</p>
        <button
          type="button"
          className="categories-btn-primary"
          onClick={fetchCategories}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  const query = searchTerm.toLowerCase().trim();
  const filteredCategories = categories.filter((category) => {
    const name = (category.name || "").toLowerCase();
    const code = String(category.code || "").toLowerCase();
    const description = (category.description || "").toLowerCase();

    return (
      name.includes(query) ||
      code.includes(query) ||
      description.includes(query)
    );
  });

  return (
    <main className="categories-page">
      {/* Header */}
      <div className="categories-header">
        <div>
          <p className="categories-breadcrumb">Workspace / Categories</p>
          <h1>Categories</h1>
          <p className="categories-subtitle">
            Organize and manage your product categories.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="categories-btn-primary"
            onClick={openAddModal}
          >
            <Plus size={17} />
            Add Category
          </button>
        )}
      </div>

      {/* Total Categories Summary Card */}
      <section className="categories-summary-card">
        <div className="categories-summary-icon">
          <Layers size={22} />
        </div>
        <div>
          <span>Total Categories</span>
          <h2>{categories.length}</h2>
        </div>
      </section>

      {/* All Categories Table Card */}
      <section className="categories-card">
        <div className="categories-card-header">
          <h3>All Categories</h3>

          <div className="categories-search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search categories..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>
        </div>

        {filteredCategories.length > 0 ? (
          <div className="categories-table-wrapper">
            <table className="categories-table">
              <thead>
                <tr>
                  <th>Category name</th>
                  <th>Code</th>
                  <th>Description</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredCategories.map((category) => (
                  <tr key={category._id}>
                    <td>
                      <div className="categories-name-cell">
                        <div className="categories-row-icon">
                          <Layers size={16} />
                        </div>
                        <span>{category.name}</span>
                      </div>
                    </td>

                    <td>
                      {category.code ? (
                        <span className="categories-code-badge">
                          {category.code}
                        </span>
                      ) : (
                        <span className="categories-muted">—</span>
                      )}
                    </td>

                    <td className="categories-description">
                      {category.description || "No description"}
                    </td>

                    {isAdmin && (
                      <td>
                        <div className="categories-actions">
                          <button
                            type="button"
                            className="categories-icon-btn edit"
                            title="Edit category"
                            onClick={() => openEditModal(category)}
                          >
                            <SquarePen size={16} />
                          </button>

                          <button
                            type="button"
                            className="categories-icon-btn delete"
                            title="Delete category"
                            onClick={() => openDeleteModal(category)}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="categories-empty">
            {searchTerm
              ? "No categories match your search."
              : "No categories added yet."}
          </p>
        )}

        <p className="categories-footer-count">
          Showing {filteredCategories.length} of {categories.length} categories
        </p>
      </section>

      {/* Add / Edit Category Modal */}
      {isAdmin && isModalOpen && (
        <div className="categories-modal-overlay" onClick={closeModal}>
          <div
            className="categories-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="categories-modal-header">
              <h3>{editingCategory ? "Edit Category" : "Add Category"}</h3>
              <button
                type="button"
                className="categories-modal-close"
                onClick={closeModal}
              >
                <X size={18} />
              </button>
            </div>

            {formError && <p className="categories-form-error">{formError}</p>}

            <form className="categories-form" onSubmit={handleSubmit}>
              <div className="categories-form-group">
                <label htmlFor="category-name">Category Name *</label>
                <input
                  id="category-name"
                  type="text"
                  name="name"
                  placeholder="e.g. Electronics"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="categories-form-group">
                <label htmlFor="category-code">Code</label>
                <input
                  id="category-code"
                  type="text"
                  name="code"
                  placeholder="e.g. 101"
                  value={formData.code}
                  onChange={handleChange}
                />
              </div>

              <div className="categories-form-group">
                <label htmlFor="category-description">Description</label>
                <textarea
                  id="category-description"
                  name="description"
                  rows="3"
                  placeholder="Brief description of this category..."
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>

              <div className="categories-modal-actions">
                <button
                  type="button"
                  className="categories-btn-secondary"
                  onClick={closeModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="categories-btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingCategory
                      ? "Save Changes"
                      : "Create Category"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isAdmin && categoryToDelete && (
        <div className="categories-modal-overlay" onClick={closeDeleteModal}>
          <div
            className="categories-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="categories-modal-header">
              <h3>Delete Category</h3>
              <button
                type="button"
                className="categories-modal-close"
                onClick={closeDeleteModal}
              >
                <X size={18} />
              </button>
            </div>

            {deleteError && (
              <p className="categories-form-error">{deleteError}</p>
            )}

            <p className="categories-delete-text">
              Are you sure you want to delete{" "}
              <strong>{categoryToDelete.name}</strong>? This action cannot be
              undone.
            </p>

            <div className="categories-modal-actions">
              <button
                type="button"
                className="categories-btn-secondary"
                onClick={closeDeleteModal}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="categories-btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default CategoriesPage;
