import { useState } from 'react';
import { useNavigate } from 'react-router';
import { signIn } from '../services/authService';

export default function SignInPage({ setUser }) {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [formData, setFormData] = useState({ username: '', password: '' });

  function handleChange(e) {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const signedInUser = await signIn(formData);
      setUser(signedInUser);
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to sign in.');
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-subtle px-4">
      <div className="card w-full max-w-[23.5rem]">
        <div className="card-body p-6">
          <h2 className="mb-2 text-[1.375rem] font-semibold text-default">
            Sign in to Makhzan
          </h2>
          <p className="mb-6 text-muted">Enter your warehouse credentials</p>

          {error && (
            <div className="mb-4 rounded-lg bg-danger-lighter p-3 text-sm text-danger-darker">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              type="text"
              name="username"
              placeholder="Username"
              className="form-control form-control-bordered"
              value={formData.username}
              onChange={handleChange}
              required
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              className="form-control form-control-bordered"
              value={formData.password}
              onChange={handleChange}
              required
            />
            <button type="submit" className="btn btn-primary mt-2 w-full">
              Sign In
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}