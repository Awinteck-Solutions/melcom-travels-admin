import React from 'react';
import { useLocation } from 'react-router-dom';
import { IconMenu2, IconSearch, IconBell, IconUser } from '@tabler/icons-react';

const Header = ({ toggleSidebar, user }) => {
  const location = useLocation();

  // Get page title based on current route
  const getPageTitle = () => {
    const path = location.pathname;
    
    switch (path) {
      case '/':
        return 'Dashboard';
      case '/flights':
        return 'Flight Bookings';
      case '/hotels':
        return 'Hotel Bookings';
      case '/rides':
        return 'Ride Bookings';
      case '/accounts':
        return 'Account Management';
      case '/blogs':
        return 'Blog Management';
      case '/users':
        return 'User Management';
      case '/contact':
        return 'Contact Messages';
      case '/legal':
        return 'Legal Documents';
      case '/faqs':
        return 'FAQ Management';
      case '/reports':
        return 'Reports & Analytics';
      case '/settings':
        return 'Settings';
      case '/profile':
        return 'Profile';
      case '/update-profile':
        return 'Update Profile';
      case '/change-password':
        return 'Change Password';
      default:
        return 'Dashboard';
    }
  };

  const getPageDescription = () => {
    const path = location.pathname;
    
    if (path === '/') {
      return 'Welcome back! Here\'s what\'s happening today.';
    }
    
    // Return appropriate descriptions for other pages
    switch (path) {
      case '/flights':
        return 'Manage all flight reservations and bookings';
      case '/hotels':
        return 'Manage all hotel reservations and bookings';
      case '/rides':
        return 'Manage all ride reservations and bookings';
      case '/accounts':
        return 'Manage user accounts and permissions';
      case '/blogs':
        return 'Manage blog posts and content';
      case '/users':
        return 'Manage customer accounts and profiles';
      case '/contact':
        return 'Manage customer inquiries and support messages';
      case '/legal':
        return 'Manage terms of service, privacy policy, and legal documents';
      case '/faqs':
        return 'Manage frequently asked questions and help content';
      case '/reports':
        return 'View detailed reports and analytics for your business';
      case '/settings':
        return 'Configure system settings and preferences';
      case '/profile':
        return 'Manage your personal information and preferences';
      case '/update-profile':
        return 'Update your personal information';
      case '/change-password':
        return 'Change your account password';
      default:
        return '';
    }
  };
  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        {/* Left side */}
        <div className="flex items-center space-x-4">
          <button
            onClick={toggleSidebar}
            className="p-2 rounded-lg hover:bg-gray-100 transition-colors"
            aria-label="Toggle Sidebar"
          >
            <IconMenu2 className="w-5 h-5 text-gray-600" />
          </button>
          
          <div className="flex items-center space-x-3">
            <h1 className="text-2xl font-bold text-gray-900">{getPageTitle()}</h1>
            <p className="text-gray-600">{getPageDescription()}</p>
          </div>
        </div>

        {/* Right side */}
        <div className="flex items-center space-x-4">
          {/* Search */}
          <div className="relative">
            <IconSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Notifications */}
          <button className="relative p-2 rounded-lg hover:bg-gray-100 transition-colors">
            <IconBell className="w-5 h-5 text-gray-600" />
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
              3
            </span>
          </button>

          {/* User Profile */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <IconUser className="w-4 h-4 text-gray-600" />
            </div>
            <div className="text-sm">
              <p className="font-medium text-gray-900">{user?.name || 'Admin User'}</p>
              <p className="text-gray-500">{user?.email || 'admin@melcom.com'}</p>
            </div>
            <button className="p-1 rounded-lg hover:bg-gray-100 transition-colors">
              <svg className="w-4 h-4 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
