// Demo user data for testing
export const demoUsers = {
  admin: {
    id: 1,
    name: 'Admin User',
    email: 'admin@melcom.com',
    role: 'admin',
    permissions: [
      'view_flights',
      'manage_bookings',
      'view_hotels',
      'view_rides',
      'manage_users',
      'view_users',
      'manage_content',
      'view_messages',
      'manage_support',
      'view_reports',
      'manage_settings',
      'admin'
    ]
  },
  manager: {
    id: 2,
    name: 'Manager User',
    email: 'manager@melcom.com',
    role: 'manager',
    permissions: [
      'view_flights',
      'manage_bookings',
      'view_hotels',
      'view_rides',
      'view_users',
      'view_messages',
      'view_reports'
    ]
  },
  staff: {
    id: 3,
    name: 'Staff User',
    email: 'staff@melcom.com',
    role: 'staff',
    permissions: [
      'view_flights',
      'view_hotels',
      'view_rides',
      'view_messages'
    ]
  }
};

// Demo login function
export const demoLogin = (email, password) => {
  // Simple demo authentication
  const user = Object.values(demoUsers).find(u => u.email === email);
  
  if (user && password === 'demo123') {
    return {
      success: true,
      user,
      token: `demo_token_${user.id}_${Date.now()}`
    };
  }
  
  return {
    success: false,
    error: 'Invalid credentials'
  };
};
