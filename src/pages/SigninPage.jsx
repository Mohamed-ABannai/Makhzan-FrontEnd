import { useState } from "react";
import { useNavigate } from "react-router";
import {
  UserRound,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import { signIn } from "../services/authService";
import Logo from "../assets/images/Makhzan-erp.png";
import "../styles/SigninPage.css";

function SignInForm({ setUser }) {
  const navigate = useNavigate();

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const [formData, setFormData] = useState({
    username: "",
    password: "",
  });

  function handleChange(event) {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });

    setError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (loading) return;

    setError("");
    setLoading(true);

    try {
      const signedInUser = await signIn(formData);

      setUser(signedInUser);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(
        err?.response?.data?.message || "Unable to sign in. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="signin-page">
      <section className="signin-brand-panel">
        <div className="signin-brand-content">
          <div className="signin-logo-container">
            <img src={Logo} alt="Makhzan ERP" className="signin-main-logo" />
          </div>

          <h1>Makhzan ERP</h1>
          <span className="signin-brand-subtitle">
            Warehouse Management System
          </span>

          <div className="signin-brand-divider" />

          <h2>Manage smarter. Operate better.</h2>
          <p>Everything your warehouse needs, in one place.</p>
        </div>

        <footer className="signin-brand-footer">
          © {new Date().getFullYear()} Makhzan ERP
        </footer>
      </section>

      <section className="signin-form-panel">
        <div className="signin-form-container">
          <div className="signin-mobile-brand">
            <img src={Logo} alt="Makhzan ERP" />
            <h2>Makhzan ERP</h2>
          </div>

          <div className="signin-heading">
            <h1>Welcome back</h1>
            <p>Sign in to access your workspace.</p>
          </div>

          {error && (
            <div className="signin-error" role="alert">
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          <form className="signin-form" onSubmit={handleSubmit}>
            <div className="signin-field">
              <label htmlFor="username">Username</label>

              <div className="signin-input-wrapper">
                <UserRound size={20} className="signin-input-icon" />

                <input
                  type="text"
                  id="username"
                  name="username"
                  placeholder="Enter your username"
                  autoComplete="username"
                  value={formData.username}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />
              </div>
            </div>

            <div className="signin-field">
              <label htmlFor="password">Password</label>

              <div className="signin-input-wrapper">
                <LockKeyhole size={20} className="signin-input-icon" />

                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  name="password"
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  value={formData.password}
                  onChange={handleChange}
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className="signin-password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                </button>
              </div>
            </div>

            <button type="submit" className="signin-submit" disabled={loading}>
              {loading ? (
                <>
                  <LoaderCircle size={20} className="signin-spinner" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight size={19} />
                </>
              )}
            </button>
          </form>

          <p className="signin-help">
            Need access? Contact your administrator.
          </p>
        </div>
      </section>
    </main>
  );
}

export default SignInForm;