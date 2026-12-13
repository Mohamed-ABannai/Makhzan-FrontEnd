import AdminDashboard from './AdminDashboard';

const Dashboard = ({ user }) => {
  if (user?.role === 'admin') {
    return <AdminDashboard user={user} />;
  }

  return null;
};

export default Dashboard;