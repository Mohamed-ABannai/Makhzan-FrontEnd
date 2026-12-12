import { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router";
import Navbar from "./components/Navbar";
import Homepage from "./pages/Homepage";
import SignInPage from "./pages/SigninPage";
import Dashboard from "./pages/Dashboard";
import { logout } from "./services/authService";
<<<<<<< HEAD
import AdminDashboard from './components/AdminDashboard'
=======
import Sidebar from "./components/Sidebar";
import "./App.css";
>>>>>>> c5323f3 (feat: add role-based sidebar and update authenticated dashboard layout)
function App() {
  function getUserFromToken() {
    const token = localStorage.getItem("token");

    if (!token) return null;

    return JSON.parse(atob(token.split(".")[1]));
  }

  const [user, setUser] = useState(getUserFromToken());

  function handleLogout() {
    logout();
    setUser(null);
  }

  return (
<<<<<<< HEAD
    <div>
      {user?.role !== 'admin' && (
  <Navbar user={user} handleLogout={handleLogout} />
)}

<Routes>
  <Route path="/" element={<Homepage />} />

  <Route
    path="/sign-in"
    element={<SignInPage setUser={setUser} />}
  />

  <Route
    path="/dashboard"
    element={
      !user ? (
        <Navigate to="/sign-in" replace />
      ) : user.role === 'admin' ? (
        <Navigate to="/admin/dashboard" replace />
      ) : (
        <Dashboard user={user} />
      )
    }
  />

  <Route
    path="/admin/dashboard"
    element={
      !user ? (
        <Navigate to="/sign-in" replace />
      ) : user.role === 'admin' ? (
        <AdminDashboard user={user} setUser={setUser} />
      ) : (
        <Navigate to="/dashboard" replace />
      )
    }
  />
</Routes>
=======
    <div className={user ? "dashboard-layout" : "auth-layout"}>
      {user && <Sidebar user={user} handleLogout={handleLogout} />}

      <div className={user ? "dashboard-content" : "auth-content"}>
        <Routes>
          <Route
            path="/"
            element={<Navigate to={user ? "/dashboard" : "/sign-in"} replace />}
          />

          <Route
            path="/sign-in"
            element={
              user ? (
                <Navigate to="/dashboard" replace />
              ) : (
                <SignInPage setUser={setUser} />
              )
            }
          />

          <Route
            path="/dashboard"
            element={
              user ? (
                <Dashboard user={user} />
              ) : (
                <Navigate to="/sign-in" replace />
              )
            }
          />

          <Route
            path="*"
            element={<Navigate to={user ? "/dashboard" : "/sign-in"} replace />}
          />
        </Routes>
      </div>
>>>>>>> c5323f3 (feat: add role-based sidebar and update authenticated dashboard layout)
    </div>
  );
}

export default App;