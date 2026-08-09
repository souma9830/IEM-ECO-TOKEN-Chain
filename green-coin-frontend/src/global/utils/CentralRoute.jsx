import React from 'react'
import useAuth from '../../features/Auth/hooks/useAuth';
import { Navigate } from 'react-router-dom';

function CentralRoute({ children }) {
  const { user, loading } = useAuth();
  if(loading){
    return null;
  }
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (user.role === 'admin') {
    return <Navigate to="/" replace />;
  }

  if (user.role !== 'central_admin') {
    return <Navigate to="/users" replace />;
  }

  return children;
}

export default CentralRoute;
