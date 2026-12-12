import { useState } from 'react';
import { Navigate, Route, Routes } from 'react-router';
import Layout from './components/Layout';
import SignInPage from './pages/SigninPage';
import Dashboard from './pages/Dashboard';
import { logout } from './services/authService';

function App() {
  function getUserFromToken() {
    const token = localStorage.getItem('token');
    if (!token) return null;
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.exp * 1000 < Date.now()) {
        localStorage.removeItem('token');
        return null;
      }
      return payload;
    } catch {
      localStorage.removeItem('token');
      return null;
    }
  }

  const [user, setUser] = useState(getUserFromToken());

  function handleLogout() {
    logout();
    setUser(null);
  }

  if (!user) {
    return (
      <Routes>
        <Route path="/sign-in" element={<SignInPage setUser={setUser} />} />
        <Route path="*" element={<Navigate to="/sign-in" />} />
      </Routes>
    );
  }

  return (
    <Layout user={user} handleLogout={handleLogout}>
      <Routes>
        <Route path="/dashboard" element={<Dashboard user={user} />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </Layout>
  );
}

export default App;