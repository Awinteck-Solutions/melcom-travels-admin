import React, { useMemo } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useGlobalContext } from '../../context/GlobalContext';

const ProtectedRoute = ({ children, requiredPermissions = [] }) => {
  const { isAuthenticated, user, loading } = useGlobalContext();
  const location = useLocation();

  // Show loading while context is initializing
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  // Memoize permission check to prevent unnecessary re-renders
  const hasRequiredPermissions = useMemo(() => {
    if (requiredPermissions.length === 0) return true;
    if (!user || !user.permissions) return false;
    
    return requiredPermissions.some(permission => 
      user.permissions.includes(permission)
    );
  }, [requiredPermissions, user?.permissions]);

  // If not authenticated, redirect to login
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // If user doesn't have required permissions, redirect to unauthorized page
  if (!hasRequiredPermissions) {
    return <Navigate to="/unauthorized" replace />;
  }

  return children;
};

export default ProtectedRoute;
