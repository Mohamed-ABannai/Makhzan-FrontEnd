import { useEffect, useState } from "react";
import {
  Users,
  UserRound,
  UserRoundPlus,
  Plus,
  Search,
  Pencil,
  Trash2,
  Mail,
  X,
  RefreshCw,
  LoaderCircle,
  AlertCircle,
  ShieldCheck,
  Upload,
} from "lucide-react";

import {
  getUsers,
  addStaff,
  updateUser,
  deleteUser,
} from "../services/userService";

import "../styles/StaffPage.css";

const initialForm = {
  username: "",
  firstName: "",
  lastName: "",
  email: "",
  password: "",
};

const getAvatarUrl = (avatar) => {
  if (!avatar?.data?.data?.length) return "";

  const bytes = new Uint8Array(avatar.data.data);
  let binary = "";

  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }

  return `data:${avatar.contentType};base64,${btoa(binary)}`;
};

const StaffPage = ({ user }) => {
  const isAdmin = user?.role === "admin";

  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [modal, setModal] = useState("");
  const [selectedStaff, setSelectedStaff] = useState(null);
  const [formData, setFormData] = useState(initialForm);
  const [avatar, setAvatar] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  const fetchStaff = async () => {
    setLoading(true);
    setError("");

    try {
      const data = await getUsers();

      if (!Array.isArray(data)) {
        throw new Error("Unable to load staff.");
      }

      setStaff(data.filter((member) => member.role === "staff"));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) {
      fetchStaff();
    }
  }, [isAdmin]);

  const searchValue = search.trim().toLowerCase();

  const filteredStaff = staff.filter((member) => {
    const fullName = `${member.firstName || ""} ${member.lastName || ""}`;

    return (
      fullName.toLowerCase().includes(searchValue) ||
      String(member.username || "")
        .toLowerCase()
        .includes(searchValue) ||
      String(member.email || "")
        .toLowerCase()
        .includes(searchValue)
    );
  });

  const openModal = (type, member = null) => {
    setModal(type);
    setSelectedStaff(member);
    setFormError("");
    setAvatar(null);
    setAvatarPreview("");

    if (member) {
      setFormData({
        username: member.username || "",
        firstName: member.firstName || "",
        lastName: member.lastName || "",
        email: member.email || "",
        password: "",
      });
    } else {
      setFormData(initialForm);
    }
  };

  const closeModal = () => {
    setModal("");
    setSelectedStaff(null);
    setFormData(initialForm);
    setAvatar(null);
    setAvatarPreview("");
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

  const handleAvatarChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFormError("Please select a valid image.");
      return;
    }

    setAvatar(file);
    setFormError("");

    const reader = new FileReader();

    reader.onload = () => {
      setAvatarPreview(reader.result);
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!isAdmin || saving) return;

    if (!formData.username.trim() || !formData.email.trim()) {
      setFormError("Username and email are required.");
      return;
    }

    if (modal === "add" && formData.password.length < 8) {
      setFormError("Password must contain at least 8 characters.");
      return;
    }

    setSaving(true);
    setFormError("");

    try {
      let result;

      if (modal === "edit") {
        const updatedData = {
          username: formData.username.trim(),
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim(),
        };

        result = await updateUser(selectedStaff._id, updatedData);
      } else {
        const newStaff = new FormData();

        newStaff.append("username", formData.username.trim());
        newStaff.append("firstName", formData.firstName.trim());
        newStaff.append("lastName", formData.lastName.trim());
        newStaff.append("email", formData.email.trim());
        newStaff.append("password", formData.password);

        if (avatar) {
          newStaff.append("avatar", avatar);
        }

        result = await addStaff(newStaff);
      }

      if (!result || typeof result === "string") {
        throw new Error("Unable to save staff member.");
      }

      closeModal();
      await fetchStaff();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!isAdmin || !selectedStaff || saving) return;

    setSaving(true);
    setFormError("");

    try {
      const result = await deleteUser(selectedStaff._id);

      if (!result || typeof result === "string") {
        throw new Error("Unable to delete staff member.");
      }

      closeModal();
      await fetchStaff();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (!isAdmin) {
    return null;
  }

  return (
    <main className="staff-page">
      <header className="staff-header">
        <div>
          <h1>Staff Management</h1>
          <p>Manage staff accounts and their information.</p>
        </div>

        <button
          className="staff-primary-button"
          onClick={() => openModal("add")}
        >
          <Plus size={18} />
          Add Staff
        </button>
      </header>

      <section className="staff-stat-card">
        <div className="staff-stat-icon">
          <Users size={26} />
        </div>

        <div className="staff-stat-info">
          <span>Total Staff</span>
          <h2>{staff.length}</h2>
          <p>Registered staff members</p>
        </div>
      </section>

      <section className="staff-table-card">
        <div className="staff-table-header">
          <div>
            <h2>All Staff</h2>
            <p>View and manage your staff directory.</p>
          </div>

          <div className="staff-table-tools">
            <div className="staff-search">
              <Search size={18} />

              <input
                type="search"
                placeholder="Search staff..."
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                aria-label="Search staff"
              />

              {search && (
                <button onClick={() => setSearch("")} aria-label="Clear search">
                  <X size={16} />
                </button>
              )}
            </div>

            <button
              className="staff-refresh-button"
              onClick={fetchStaff}
              disabled={loading}
              title="Refresh staff"
              aria-label="Refresh staff"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="staff-empty-state">
            <LoaderCircle size={32} className="staff-spinner" />
            <h3>Loading staff...</h3>
          </div>
        ) : error ? (
          <div className="staff-empty-state">
            <AlertCircle size={32} color="#dc2626" />
            <h3>Unable to load staff</h3>
            <p>{error}</p>

            <button className="staff-primary-button" onClick={fetchStaff}>
              Try Again
            </button>
          </div>
        ) : filteredStaff.length === 0 ? (
          <div className="staff-empty-state">
            <div className="staff-empty-icon">
              {search ? <Search size={30} /> : <Users size={30} />}
            </div>

            <h3>{search ? "No matching staff" : "No staff members yet"}</h3>

            <p>
              {search
                ? "Try searching with a different keyword."
                : "Your registered staff members will appear here."}
            </p>

            {search ? (
              <button
                className="staff-secondary-button"
                onClick={() => setSearch("")}
              >
                Clear Search
              </button>
            ) : (
              <button
                className="staff-primary-button"
                onClick={() => openModal("add")}
              >
                <Plus size={18} />
                Add First Staff
              </button>
            )}
          </div>
        ) : (
          <div className="staff-table-wrapper">
            <table className="staff-table">
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredStaff.map((member) => {
                  const avatarUrl = getAvatarUrl(member.avatar);

                  return (
                    <tr key={member._id}>
                      <td>
                        <div className="staff-name">
                          <div className="staff-avatar">
                            {avatarUrl ? (
                              <img src={avatarUrl} alt={member.username} />
                            ) : (
                              <UserRound size={21} />
                            )}
                          </div>

                          <span>
                            {`${member.firstName || ""} ${
                              member.lastName || ""
                            }`.trim() || member.username}
                          </span>
                        </div>
                      </td>

                      <td>{member.username}</td>

                      <td>
                        <div className="staff-contact">
                          <Mail size={15} />
                          {member.email}
                        </div>
                      </td>

                      <td>
                        <span className="staff-role">
                          <ShieldCheck size={14} />
                          Staff
                        </span>
                      </td>

                      <td>
                        <div className="staff-actions">
                          <button
                            className="staff-edit-button"
                            onClick={() => openModal("edit", member)}
                            title="Edit staff"
                            aria-label={`Edit ${member.username}`}
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            className="staff-delete-button"
                            onClick={() => openModal("delete", member)}
                            title="Delete staff"
                            aria-label={`Delete ${member.username}`}
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {!loading && !error && (
          <div className="staff-table-footer">
            Showing {filteredStaff.length} of {staff.length} staff members
          </div>
        )}
      </section>

      {modal && (
        <div
          className="staff-modal-overlay"
          onClick={() => !saving && closeModal()}
        >
          <section
            className="staff-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="staff-modal-title"
          >
            <div className="staff-modal-header">
              <div
                className={`staff-modal-icon ${
                  modal === "delete" ? "danger" : ""
                }`}
              >
                {modal === "delete" ? (
                  <Trash2 size={24} />
                ) : modal === "edit" ? (
                  <Pencil size={24} />
                ) : (
                  <UserRoundPlus size={24} />
                )}
              </div>

              <button
                className="staff-close-button"
                onClick={closeModal}
                disabled={saving}
                aria-label="Close modal"
              >
                <X size={22} />
              </button>
            </div>

            <div className="staff-modal-title">
              <h2 id="staff-modal-title">
                {modal === "delete"
                  ? "Delete Staff Member?"
                  : modal === "edit"
                    ? "Edit Staff"
                    : "Add Staff"}
              </h2>

              <p>
                {modal === "delete"
                  ? "This action cannot be undone."
                  : modal === "edit"
                    ? "Update the staff member's information."
                    : "Create a new staff account."}
              </p>
            </div>

            {formError && (
              <div className="staff-form-error" role="alert">
                <AlertCircle size={18} />
                {formError}
              </div>
            )}

            {modal === "delete" ? (
              <>
                <p className="staff-delete-message">
                  Are you sure you want to delete{" "}
                  <strong>{selectedStaff.username}</strong>?
                </p>

                <div className="staff-delete-warning">
                  <AlertCircle size={18} />
                  Check this staff member's existing invoices before deleting
                  the account.
                </div>

                <div className="staff-modal-footer">
                  <button
                    className="staff-secondary-button"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    className="staff-danger-button"
                    onClick={handleDelete}
                    disabled={saving}
                  >
                    {saving ? "Deleting..." : "Delete Staff"}
                  </button>
                </div>
              </>
            ) : (
              <form className="staff-form" onSubmit={handleSubmit}>
                {modal === "add" && (
                  <div className="staff-upload">
                    <div className="staff-upload-icon">
                      {avatarPreview ? (
                        <img src={avatarPreview} alt="Avatar preview" />
                      ) : (
                        <UserRound size={30} />
                      )}
                    </div>

                    <div className="staff-upload-info">
                      <label
                        htmlFor="staff-avatar"
                        className="staff-upload-button"
                      >
                        <Upload size={15} />
                        {avatar ? "Change Avatar" : "Upload Avatar"}
                      </label>

                      <input
                        id="staff-avatar"
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        disabled={saving}
                      />

                      <p>{avatar ? avatar.name : "Profile image (optional)"}</p>
                    </div>
                  </div>
                )}

                {modal === "edit" && (
                  <div className="staff-upload">
                    <div className="staff-upload-icon">
                      {getAvatarUrl(selectedStaff.avatar) ? (
                        <img
                          src={getAvatarUrl(selectedStaff.avatar)}
                          alt={selectedStaff.username}
                        />
                      ) : (
                        <UserRound size={30} />
                      )}
                    </div>

                    <div className="staff-upload-info">
                      <strong>{selectedStaff.username}</strong>
                      <p>Current profile image</p>
                    </div>
                  </div>
                )}

                <div className="staff-form-row">
                  <div className="staff-form-group">
                    <label htmlFor="staff-first-name">First Name</label>

                    <input
                      id="staff-first-name"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      placeholder="First name"
                    />
                  </div>

                  <div className="staff-form-group">
                    <label htmlFor="staff-last-name">Last Name</label>

                    <input
                      id="staff-last-name"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Last name"
                    />
                  </div>
                </div>

                <div className="staff-form-group">
                  <label htmlFor="staff-username">
                    Username <span>*</span>
                  </label>

                  <input
                    id="staff-username"
                    name="username"
                    value={formData.username}
                    onChange={handleChange}
                    placeholder="Enter username"
                    required
                  />
                </div>

                <div className="staff-form-group">
                  <label htmlFor="staff-email">
                    Email Address <span>*</span>
                  </label>

                  <input
                    id="staff-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter email address"
                    required
                  />
                </div>

                {modal === "add" && (
                  <div className="staff-form-group">
                    <label htmlFor="staff-password">
                      Password <span>*</span>
                    </label>

                    <input
                      id="staff-password"
                      type="password"
                      name="password"
                      value={formData.password}
                      onChange={handleChange}
                      placeholder="Enter password"
                      minLength={8}
                      autoComplete="new-password"
                      required
                    />

                    <small>Minimum 8 characters.</small>
                  </div>
                )}

                <div className="staff-role-info">
                  <ShieldCheck size={20} />

                  <div>
                    <strong>Staff Account</strong>
                    <p>Standard staff permissions will be applied.</p>
                  </div>
                </div>

                <div className="staff-modal-footer">
                  <button
                    type="button"
                    className="staff-secondary-button"
                    onClick={closeModal}
                    disabled={saving}
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    className="staff-primary-button"
                    disabled={saving}
                  >
                    {saving
                      ? "Saving..."
                      : modal === "edit"
                        ? "Save Changes"
                        : "Add Staff"}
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

export default StaffPage;