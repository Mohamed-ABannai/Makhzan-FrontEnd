import AdminDashboard from "./AdminDashboard";
import StaffDashboard from "./StaffDashboard";

function Dashboard({ user }) {
  if (user?.role === "admin") {
    return <AdminDashboard user={user} />;
  }

  if (user?.role === "staff") {
    return <StaffDashboard user={user} />;
  }

  return null;
}

export default Dashboard;