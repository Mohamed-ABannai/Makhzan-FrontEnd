import { useEffect, useRef, useState } from "react";
import {
  Plus,
  Package,
  PackageCheck,
  TriangleAlert,
  PackageX,
  Search,
  SquarePen,
  Trash2,
  X,
  ImagePlus,
  Info,
  LoaderCircle,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import {
  getInventory,
  createInventoryItem,
  updateInventoryItem,
  deleteInventoryItem,
  getInventoryImageUrl,
} from "../services/inventoryService";
import { getCategories } from "../services/categoryService";
import { getSuppliers } from "../services/supplierService";
import "../styles/InventoryPage.css";

function ProductThumbnail({
  productId,
  alt,
  className,
  fallbackClassName,
  iconSize = 16,
}) {
  const [hasError, setHasError] = useState(false);

  useEffect(() => {
    setHasError(false);
  }, [productId]);

  if (!productId || hasError) {
    return (
      <div className={fallbackClassName}>
        <Package size={iconSize} />
      </div>
    );
  }

  return (
    <img
      src={getInventoryImageUrl(productId)}
      alt={alt}
      className={className}
      onError={() => setHasError(true)}
    />
  );
}

function InventoryPage({ user }) {
  const isAdmin = user && user.role === "admin";
  const fileInputRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filters
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // Product Details modal
  const [selectedProduct, setSelectedProduct] = useState(null);

  // Add / Edit Product modal
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    supplier: "",
    costPrice: "",
    sellPrice: "",
    quantity: "0",
    minStock: "10",
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Delete confirmation modal
  const [productToDelete, setProductToDelete] = useState(null);
  const [deleteError, setDeleteError] = useState("");
  const [deleting, setDeleting] = useState(false);

  async function fetchInventoryData() {
    try {
      setLoading(true);
      setError("");

      const [inventoryData, categoriesData, suppliersData] = await Promise.all([
        getInventory(),
        getCategories(),
        getSuppliers(),
      ]);

      if (typeof inventoryData === "string") {
        setError(inventoryData);
        return;
      }

      if (typeof categoriesData === "string") {
        setError(categoriesData);
        return;
      }

      if (typeof suppliersData === "string") {
        setError(suppliersData);
        return;
      }

      setProducts(inventoryData);
      setCategories(categoriesData);
      setSuppliers(suppliersData);
    } catch (err) {
      setError("Unable to load inventory data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchInventoryData();
  }, []);

  function getStockStatus(product) {
    const qty = Number(product.quantity || 0);
    let min = 10;
    if (product.minStock !== undefined && product.minStock !== null) {
      min = Number(product.minStock);
    }

    if (qty <= 0) {
      return { key: "out", label: "Out of stock", className: "out" };
    }
    if (qty <= min) {
      return { key: "low", label: "Low stock", className: "low" };
    }
    return { key: "in", label: "In stock", className: "in" };
  }

  function openAddModal() {
    setEditingProduct(null);
    setFormData({
      name: "",
      category: "",
      supplier: "",
      costPrice: "",
      sellPrice: "",
      quantity: "0",
      minStock: "10",
    });
    setImageFile(null);
    setImagePreview("");
    setFormError("");
    setIsFormOpen(true);
  }

  function openEditModal(product) {
    setSelectedProduct(null);
    setEditingProduct(product);
    setFormData({
      name: product.name || "",
      category: product.category?._id || product.category || "",
      supplier: product.supplier?._id || product.supplier || "",
      costPrice:
        product.costPrice !== undefined ? String(product.costPrice) : "",
      sellPrice:
        product.sellPrice !== undefined ? String(product.sellPrice) : "",
      quantity: product.quantity !== undefined ? String(product.quantity) : "0",
      minStock:
        product.minStock !== undefined ? String(product.minStock) : "10",
    });
    setImageFile(null);
    setImagePreview(product._id ? getInventoryImageUrl(product._id) : "");
    setFormError("");
    setIsFormOpen(true);
  }

  function closeFormModal() {
    setIsFormOpen(false);
    setEditingProduct(null);
    setImageFile(null);
    setImagePreview("");
    setFormError("");
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  }

  function handleImageChange(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (!formData.name.trim()) {
      setFormError("Product name is required.");
      return;
    }

    if (!formData.category) {
      setFormError("Please select a category.");
      return;
    }

    if (!formData.supplier) {
      setFormError("Please select a supplier.");
      return;
    }

    if (formData.costPrice === "" || Number(formData.costPrice) < 0) {
      setFormError("Please enter a valid cost price.");
      return;
    }

    if (formData.sellPrice === "" || Number(formData.sellPrice) < 0) {
      setFormError("Please enter a valid selling price.");
      return;
    }

    try {
      setSubmitting(true);
      setFormError("");

      const payload = new FormData();
      payload.append("name", formData.name.trim());
      payload.append("category", formData.category);
      payload.append("supplier", formData.supplier);
      payload.append("costPrice", formData.costPrice);
      payload.append("sellPrice", formData.sellPrice);
      payload.append(
        "quantity",
        formData.quantity === "" ? "0" : formData.quantity,
      );
      payload.append(
        "minStock",
        formData.minStock === "" ? "10" : formData.minStock,
      );

      if (imageFile) {
        payload.append("image", imageFile);
      }

      let result;
      if (editingProduct) {
        result = await updateInventoryItem(editingProduct._id, payload);
      } else {
        result = await createInventoryItem(payload);
      }

      if (typeof result === "string") {
        setFormError(result);
        return;
      }

      closeFormModal();
      fetchInventoryData();
    } catch (err) {
      setFormError("Unable to save product.");
    } finally {
      setSubmitting(false);
    }
  }

  function openDeleteModal(product) {
    setProductToDelete(product);
    setDeleteError("");
  }

  function closeDeleteModal() {
    setProductToDelete(null);
    setDeleteError("");
  }

  async function handleConfirmDelete() {
    if (!productToDelete) return;

    try {
      setDeleting(true);
      setDeleteError("");

      const result = await deleteInventoryItem(productToDelete._id);

      if (typeof result === "string") {
        setDeleteError(result);
        return;
      }

      closeDeleteModal();
      fetchInventoryData();
    } catch (err) {
      setDeleteError("Unable to delete product.");
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return (
      <div className="inventory-state">
        <LoaderCircle size={36} className="inventory-spinner" />
        <h3>Loading inventory</h3>
        <p>Fetching products and stock levels...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="inventory-state inventory-error-state">
        <AlertCircle size={38} />
        <h3>Unable to load inventory</h3>
        <p>{error}</p>
        <button
          type="button"
          className="inventory-btn-primary"
          onClick={fetchInventoryData}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  // Summary counts
  let inStockCount = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;

  for (const product of products) {
    const status = getStockStatus(product);
    if (status.key === "in") inStockCount++;
    if (status.key === "low") lowStockCount++;
    if (status.key === "out") outOfStockCount++;
  }

  // Filtered products
  const query = searchTerm.toLowerCase().trim();
  const filteredProducts = products.filter((product) => {
    const name = (product.name || "").toLowerCase();
    const sku = (product.sku || "").toLowerCase();
    const matchesSearch = name.includes(query) || sku.includes(query);

    const productCategoryId = product.category?._id || product.category || "";
    const matchesCategory =
      selectedCategory === "all" || productCategoryId === selectedCategory;

    const status = getStockStatus(product);
    const matchesStatus =
      selectedStatus === "all" || status.key === selectedStatus;

    return matchesSearch && matchesCategory && matchesStatus;
  });

  // Live profit preview in Add/Edit modal
  const hasPriceInput = formData.costPrice !== "" || formData.sellPrice !== "";
  const liveProfit =
    Number(formData.sellPrice || 0) - Number(formData.costPrice || 0);

  return (
    <main className="inventory-page">
      {/* Header */}
      <div className="inventory-header">
        <div>
          <p className="inventory-breadcrumb">Workspace / Inventory</p>
          <h1>Inventory</h1>
          <p className="inventory-subtitle">
            Track products and monitor stock levels.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            className="inventory-btn-primary"
            onClick={openAddModal}
          >
            <Plus size={17} />
            Add Product
          </button>
        )}
      </div>

      {/* Clickable 2x2 Stat Cards */}
      <section className="inventory-stats-grid">
        <button
          type="button"
          className={`inventory-stat-card ${selectedStatus === "all" ? "active" : ""}`}
          onClick={() => setSelectedStatus("all")}
        >
          <div className="inventory-stat-top">
            <span>Total Products</span>
            <div className="inventory-stat-icon purple">
              <Package size={18} />
            </div>
          </div>
          <h3>{products.length}</h3>
        </button>

        <button
          type="button"
          className={`inventory-stat-card ${selectedStatus === "in" ? "active" : ""}`}
          onClick={() =>
            setSelectedStatus(selectedStatus === "in" ? "all" : "in")
          }
        >
          <div className="inventory-stat-top">
            <span>In Stock</span>
            <div className="inventory-stat-icon green">
              <PackageCheck size={18} />
            </div>
          </div>
          <h3>{inStockCount}</h3>
        </button>

        <button
          type="button"
          className={`inventory-stat-card ${selectedStatus === "low" ? "active" : ""}`}
          onClick={() =>
            setSelectedStatus(selectedStatus === "low" ? "all" : "low")
          }
        >
          <div className="inventory-stat-top">
            <span>Low Stock</span>
            <div className="inventory-stat-icon warning">
              <TriangleAlert size={18} />
            </div>
          </div>
          <h3>{lowStockCount}</h3>
        </button>

        <button
          type="button"
          className={`inventory-stat-card ${selectedStatus === "out" ? "active" : ""}`}
          onClick={() =>
            setSelectedStatus(selectedStatus === "out" ? "all" : "out")
          }
        >
          <div className="inventory-stat-top">
            <span>Out of Stock</span>
            <div className="inventory-stat-icon danger">
              <PackageX size={18} />
            </div>
          </div>
          <h3>{outOfStockCount}</h3>
        </button>
      </section>

      {/* Products Card */}
      <section className="inventory-card">
        <div className="inventory-card-header">
          <h3>All Products</h3>
        </div>

        {/* Search + Category + Status Filters */}
        <div className="inventory-filters">
          <div className="inventory-search-box">
            <Search size={16} />
            <input
              type="text"
              placeholder="Search by product name or SKU..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          <select
            className="inventory-select"
            value={selectedCategory}
            onChange={(event) => setSelectedCategory(event.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category._id} value={category._id}>
                {category.name}
              </option>
            ))}
          </select>

          <select
            className="inventory-select"
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
          >
            <option value="all">All statuses</option>
            <option value="in">In stock</option>
            <option value="low">Low stock</option>
            <option value="out">Out of stock</option>
          </select>
        </div>

        {/* Table */}
        {filteredProducts.length > 0 ? (
          <div className="inventory-table-wrapper">
            <table className="inventory-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  {isAdmin && <th>Cost</th>}
                  <th>Price</th>
                  <th>Qty</th>
                  <th>Status</th>
                  {isAdmin && <th>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((product) => {
                  const status = getStockStatus(product);

                  return (
                    <tr
                      key={product._id}
                      onClick={() => setSelectedProduct(product)}
                    >
                      <td>
                        <div className="inventory-product-cell">
                          <ProductThumbnail
                            productId={product._id}
                            alt={product.name}
                            className="inventory-row-thumb"
                            fallbackClassName="inventory-row-icon"
                            iconSize={16}
                          />
                          <div>
                            <div className="inventory-product-name">
                              {product.name}
                            </div>
                            <div className="inventory-product-sku">
                              {product.sku || "No SKU"}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="inventory-muted-cell">
                        {product.category?.name || "Uncategorized"}
                      </td>

                      {isAdmin && (
                        <td>{Number(product.costPrice || 0).toFixed(3)}</td>
                      )}

                      <td className="inventory-price-cell">
                        {Number(product.sellPrice || 0).toFixed(3)}
                      </td>

                      <td>{product.quantity ?? 0}</td>

                      <td>
                        <span
                          className={`inventory-status-badge ${status.className}`}
                        >
                          {status.label}
                        </span>
                      </td>

                      {isAdmin && (
                        <td onClick={(event) => event.stopPropagation()}>
                          <div className="inventory-actions">
                            <button
                              type="button"
                              className="inventory-icon-btn edit"
                              title="Edit product"
                              onClick={() => openEditModal(product)}
                            >
                              <SquarePen size={16} />
                            </button>

                            <button
                              type="button"
                              className="inventory-icon-btn delete"
                              title="Delete product"
                              onClick={() => openDeleteModal(product)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="inventory-empty">
            {searchTerm ||
            selectedCategory !== "all" ||
            selectedStatus !== "all"
              ? "No products match your current filters."
              : "No products added yet."}
          </p>
        )}

        <div className="inventory-footer">
          <span>
            Showing {filteredProducts.length} of {products.length} products
          </span>
          <span>Prices in BHD</span>
        </div>
      </section>

      {/* Product Details Modal (Role-Aware) */}
      {selectedProduct && (
        <div
          className="inventory-modal-overlay"
          onClick={() => setSelectedProduct(null)}
        >
          <div
            className="inventory-modal details-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="inventory-modal-header">
              <h3>Product Details</h3>
              <button
                type="button"
                className="inventory-modal-close"
                onClick={() => setSelectedProduct(null)}
              >
                <X size={18} />
              </button>
            </div>

            <div className="inventory-details-hero">
              <ProductThumbnail
                productId={selectedProduct._id}
                alt={selectedProduct.name}
                className="inventory-details-image"
                fallbackClassName="inventory-details-placeholder"
                iconSize={36}
              />

              <div className="inventory-details-title">
                <h4>{selectedProduct.name}</h4>
                <p>SKU: {selectedProduct.sku || "N/A"}</p>
                <span
                  className={`inventory-status-badge ${getStockStatus(selectedProduct).className}`}
                >
                  {getStockStatus(selectedProduct).label}
                </span>
                <div className="inventory-details-price">
                  {Number(selectedProduct.sellPrice || 0).toFixed(3)} BHD
                </div>
              </div>
            </div>

            <div className="inventory-details-grid">
              <div>
                <span>Category</span>
                <strong>
                  {selectedProduct.category?.name || "Uncategorized"}
                </strong>
              </div>

              <div>
                <span>Supplier</span>
                <strong>
                  {selectedProduct.supplier?.name || "Unknown Supplier"}
                </strong>
              </div>

              <div>
                <span>Available quantity</span>
                <strong>{selectedProduct.quantity ?? 0} units</strong>
              </div>

              <div>
                <span>Minimum stock</span>
                <strong>
                  {selectedProduct.minStock !== undefined
                    ? selectedProduct.minStock
                    : 10}{" "}
                  units
                </strong>
              </div>

              {isAdmin && (
                <>
                  <div>
                    <span>Cost price</span>
                    <strong>
                      {Number(selectedProduct.costPrice || 0).toFixed(3)} BHD
                    </strong>
                  </div>

                  <div>
                    <span>Profit per unit</span>
                    <strong>
                      {(
                        Number(selectedProduct.sellPrice || 0) -
                        Number(selectedProduct.costPrice || 0)
                      ).toFixed(3)}{" "}
                      BHD
                    </strong>
                  </div>
                </>
              )}
            </div>

            <div className="inventory-details-footer">
              <button
                type="button"
                className="inventory-btn-secondary"
                onClick={() => setSelectedProduct(null)}
              >
                Close
              </button>

              {isAdmin && (
                <button
                  type="button"
                  className="inventory-btn-primary"
                  onClick={() => openEditModal(selectedProduct)}
                >
                  Edit Product
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Product Modal (Admin Only) */}
      {isAdmin && isFormOpen && (
        <div className="inventory-modal-overlay" onClick={closeFormModal}>
          <div
            className="inventory-modal form-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="inventory-form-top">
              <div className="inventory-form-badge">
                <Package size={20} />
              </div>
              <button
                type="button"
                className="inventory-modal-close"
                onClick={closeFormModal}
              >
                <X size={18} />
              </button>
            </div>

            <h3 className="inventory-form-title">
              {editingProduct ? "Edit Product" : "Add Product"}
            </h3>
            <p className="inventory-form-subtitle">
              {editingProduct
                ? "Update product information, pricing, and stock levels."
                : "Add a new product to your warehouse inventory."}
            </p>

            {formError && <p className="inventory-form-error">{formError}</p>}

            <form className="inventory-form" onSubmit={handleSubmit}>
              {/* Image Upload */}
              <div
                className="inventory-upload-box"
                onClick={() =>
                  fileInputRef.current && fileInputRef.current.click()
                }
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  className="inventory-hidden-input"
                  onChange={handleImageChange}
                />

                {imagePreview ? (
                  <div className="inventory-upload-preview">
                    <img
                      src={imagePreview}
                      alt="Product preview"
                      onError={(event) => {
                        event.currentTarget.style.display = "none";
                      }}
                    />
                    <span>Click to change product photo</span>
                  </div>
                ) : (
                  <>
                    <ImagePlus size={24} className="inventory-upload-icon" />
                    <strong>Click to upload product image</strong>
                    <span>Choose a product photo</span>
                  </>
                )}
              </div>

              {/* Product Name */}
              <div className="inventory-form-group">
                <label htmlFor="product-name">Product name *</label>
                <input
                  id="product-name"
                  type="text"
                  name="name"
                  placeholder="Enter product name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>

              {/* Category & Supplier */}
              <div className="inventory-form-row">
                <div className="inventory-form-group">
                  <label htmlFor="product-category">Category *</label>
                  <select
                    id="product-category"
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category._id} value={category._id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="inventory-form-group">
                  <label htmlFor="product-supplier">Supplier *</label>
                  <select
                    id="product-supplier"
                    name="supplier"
                    value={formData.supplier}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select supplier</option>
                    {suppliers.map((supplier) => (
                      <option key={supplier._id} value={supplier._id}>
                        {supplier.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Cost Price & Selling Price */}
              <div className="inventory-form-row">
                <div className="inventory-form-group">
                  <label htmlFor="product-cost">Cost price (BHD) *</label>
                  <input
                    id="product-cost"
                    type="number"
                    name="costPrice"
                    step="0.001"
                    min="0"
                    placeholder="0.000"
                    value={formData.costPrice}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="inventory-form-group">
                  <label htmlFor="product-sell">Selling price (BHD) *</label>
                  <input
                    id="product-sell"
                    type="number"
                    name="sellPrice"
                    step="0.001"
                    min="0"
                    placeholder="0.000"
                    value={formData.sellPrice}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Live Profit Preview */}
              {hasPriceInput && (
                <div
                  className={`inventory-profit-preview ${liveProfit < 0 ? "loss" : "profit"}`}
                >
                  <span>
                    {liveProfit < 0
                      ? "Warning: Selling price is below cost price"
                      : "Estimated profit per unit"}
                  </span>
                  <strong>{liveProfit.toFixed(3)} BHD</strong>
                </div>
              )}

              {/* Stock Quantity & Minimum Stock */}
              <div className="inventory-form-row">
                <div className="inventory-form-group">
                  <label htmlFor="product-qty">Stock quantity</label>
                  <input
                    id="product-qty"
                    type="number"
                    name="quantity"
                    min="0"
                    value={formData.quantity}
                    onChange={handleChange}
                  />
                </div>

                <div className="inventory-form-group">
                  <label htmlFor="product-min">Minimum stock</label>
                  <input
                    id="product-min"
                    type="number"
                    name="minStock"
                    min="0"
                    value={formData.minStock}
                    onChange={handleChange}
                  />
                </div>
              </div>

              {/* SKU Info Note */}
              <div className="inventory-sku-note">
                <Info size={16} />
                <span>
                  {editingProduct
                    ? `Current product SKU: ${editingProduct.sku || "N/A"}`
                    : "SKU will be automatically generated based on the selected category."}
                </span>
              </div>

              <div className="inventory-modal-actions">
                <button
                  type="button"
                  className="inventory-btn-secondary"
                  onClick={closeFormModal}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="inventory-btn-primary"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingProduct
                      ? "Save Changes"
                      : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal (Admin Only) */}
      {isAdmin && productToDelete && (
        <div className="inventory-modal-overlay" onClick={closeDeleteModal}>
          <div
            className="inventory-modal delete-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="inventory-delete-icon">
              <Trash2 size={20} />
            </div>

            <h3 className="inventory-delete-title">Delete product?</h3>
            <p className="inventory-delete-text">
              Are you sure you want to delete{" "}
              <strong>{productToDelete.name}</strong>? This action cannot be
              undone.
            </p>

            <div className="inventory-delete-warning">
              <TriangleAlert size={16} />
              <span>
                Products linked to existing invoices cannot be deleted.
              </span>
            </div>

            {deleteError && (
              <p className="inventory-form-error">{deleteError}</p>
            )}

            <div className="inventory-modal-actions">
              <button
                type="button"
                className="inventory-btn-secondary"
                onClick={closeDeleteModal}
                disabled={deleting}
              >
                Cancel
              </button>

              <button
                type="button"
                className="inventory-btn-danger"
                onClick={handleConfirmDelete}
                disabled={deleting}
              >
                {deleting ? "Deleting..." : "Delete Product"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default InventoryPage;
