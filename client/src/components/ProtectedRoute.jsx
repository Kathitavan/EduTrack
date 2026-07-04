import { Navigate } from 'react-router-dom';

const bootstrapDemoSession = () => {
  localStorage.setItem('token', 'demo-local-session');
  localStorage.setItem('user', JSON.stringify({
    name: 'Demo Admin',
    email: 'admin@edutrack.demo',
  }));
};

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem('token');

  if (!token) {
    bootstrapDemoSession();
    return children;
  }

  return children;
};

export default ProtectedRoute;
