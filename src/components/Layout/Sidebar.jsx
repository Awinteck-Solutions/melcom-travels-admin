import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  IconDashboard, 
  IconUsers, 
  IconPlane, 
  IconBuilding, 
  IconCar, 
  IconArticle, 
  IconUser, 
  IconMail, 
  IconFileText, 
  IconHelp, 
  IconChartBar, 
  IconSettings,
  IconChevronRight
} from '@tabler/icons-react';

const Sidebar = ({ isCollapsed, toggleSidebar }) => {
  const navigationItems = [
    {
      title: 'Main',
      items: [
        { name: 'Dashboard', path: '/', icon: IconDashboard },
        { name: 'Account Management', path: '/accounts', icon: IconUsers }
      ]
    },
    {
      title: 'Bookings',
      items: [
        { name: 'Flights', path: '/flights', icon: IconPlane },
        { name: 'Hotels', path: '/hotels', icon: IconBuilding },
        { name: 'Rides', path: '/rides', icon: IconCar }
      ]
    },
    {
      title: 'Content',
      items: [
        { name: 'Blogs', path: '/blogs', icon: IconArticle },
        { name: 'Users', path: '/users', icon: IconUser },
        { name: 'Contact Us', path: '/contact', icon: IconMail },
        { name: 'Legal', path: '/legal', icon: IconFileText },
        { name: 'FAQs', path: '/faqs', icon: IconHelp }
      ]
    },
    // {
    //   title: 'Analytics',
    //   items: [
    //     { name: 'Reports', path: '/reports', icon: IconChartBar },
    //     { name: 'Settings', path: '/settings', icon: IconSettings }
    //   ]
    // }
  ];

  return (
    <div className={`bg-gradient-to-r from-[#364A9C] to-[#131A36] border-r border-gray-200 h-full transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Logo */}
      <div className="p-4l border-b border-white/20 bg-white border-r-2 border-r-[#364A9C]">
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-3'} rounded w-fit mx-auto`}>
          <div className={`${isCollapsed ? 'w-10 h-10 m-1l ' : 'h-20 m-2'} flex items-center justify-center`}>
            <img 
              src="/logo.svg" 
              alt="MELCOM Logo" 
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-6">
        {navigationItems.map((section, sectionIndex) => (
          <div key={sectionIndex}>
            {!isCollapsed && (
              <h3 className="text-xs font-semibold text-white/70 uppercase tracking-wider mb-3">
                {section.title}
              </h3>
            )}
            <ul className="space-y-1">
              {section.items.map((item, itemIndex) => {
                const Icon = item.icon;
                return (
                  <li key={itemIndex}>
                    <NavLink
                      to={item.path}
                      className={({ isActive }) =>
                        `flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                          isActive
                            ? 'bg-white/20 text-white border-r-2 border-white pr-7'
                            : 'text-white/80 hover:bg-white/10 hover:text-white'
                        }`
                      }
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {!isCollapsed && <span>{item.name}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
