import React, { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { IconMenu2, IconSearch, IconBell, IconUser, IconLogout, IconChevronDown, IconSettings } from '@tabler/icons-react';
import { useGlobalContext } from '../../context/GlobalContext';

const Header = ({ toggleSidebar, user }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useGlobalContext();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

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

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };

    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [dropdownOpen]);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setDropdownOpen(false);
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
            <h1 className="text-xl font-bold text-gray-900">{getPageTitle()}</h1>
            {/* <p className="text-gray-600 hidden lg:block">{getPageDescription()}</p> */}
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

          {/* User Profile Dropdown */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center overflow-hidden">
                {user?.image ? (
                  <img src={user.image} alt={user?.name || 'User'} className="w-full h-full object-cover" />
                ) : (
                  <IconUser className="w-4 h-4 text-gray-600" />
                )}
              </div>
              <div className="text-sm text-left hidden md:block">
                <p className="font-medium text-gray-900">{user?.name || user?.firstname || 'Admin User'}</p>
                <p className="text-gray-500 text-xs">{user?.email || 'admin@melcom.com'}</p>
              </div>
              <IconChevronDown className={`w-4 h-4 text-gray-600 transition-transform ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {dropdownOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
                <div className="px-4 py-3 border-b border-gray-200">
                  <p className="text-sm font-medium text-gray-900">{user?.name || user?.firstname || 'Admin User'}</p>
                  <p className="text-xs text-gray-500 truncate">{user?.email || 'admin@melcom.com'}</p>
                </div>
                
                <button
                  onClick={() => {
                    navigate('/profile');
                    setDropdownOpen(false);
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <IconUser className="w-4 h-4" />
                  <span>Profile</span>
                </button>

                <button
                  onClick={() => {
                    navigate('/settings');
                    setDropdownOpen(false);
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                >
                  <IconSettings className="w-4 h-4" />
                  <span>Settings</span>
                </button>

                <div className="border-t border-gray-200 my-2"></div>

                <button
                  onClick={handleLogout}
                  className="w-full flex items-center space-x-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <IconLogout className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
