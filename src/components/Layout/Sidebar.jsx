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
  IconChevronRight,
  IconDashboardFilled,
  IconDashboardOff,
  IconLayoutDashboard,
  IconLayoutSidebarLeftExpand,
  IconBrandPlanetscale,
  IconPlaneTilt,
  IconPlaneDeparture,
  IconBuildingSkyscraper,
  IconBrandSuperhuman,
  IconPlaneInflight,
  IconCloudNetwork,
  IconContract,
  IconServerCog,
  IconSignLeftFilled
} from '@tabler/icons-react';
import { Divider } from '@mantine/core';

const Sidebar = ({ isCollapsed, toggleSidebar }) => {
  const navigationItems = [
    {
      title: 'Main Menu',
      items: [
        { name: 'Dashboard', path: '/', icon: IconLayoutDashboard },
        { name: 'Flights', path: '/flights', icon: IconPlaneDeparture },
        // { name: 'Hotels', path: '/hotels', icon: IconBuildingSkyscraper },
        // { name: 'Rides', path: '/rides', icon: IconCar },
       
      ]
    },
    {
      title: 'People & Accounts',
      items: [
        { name: 'Admin Management', path: '/accounts', icon: IconBrandSuperhuman },
        { name: 'Users', path: '/users', icon: IconUsers },
      ]
    },
    {
      title: 'Content & Communication',
      items: [
        { name: 'Blogs', path: '/blogs', icon: IconArticle },
        { name: 'Flight Deals', path: '/flight-deals', icon: IconPlaneInflight },
        { name: 'Country & Places', path: '/country-places', icon: IconCloudNetwork },
        { name: 'Support Forms', path: '/support-forms', icon: IconMail },
        { name: 'Contact Us', path: '/contact', icon: IconContract },
        { name: 'FAQs', path: '/faqs', icon: IconHelp }
      ]
    },
    {
      title: 'Legal & Compliance',
      items: [
        { name: 'Terms of Service', path: '/terms-of-service', icon: IconFileText },
        { name: 'Privacy Policy', path: '/privacy-policy', icon: IconSignLeftFilled },
      ]
    }
  ];

  return (
    <div className={`bg-gradient-to-r to-[#364A9C] from-[#131A36] border-r border-gray-200 h-full flex flex-col transition-all duration-300 ${
      isCollapsed ? 'w-16' : 'w-64'
    }`}>
      {/* Logo */}
      <div className="p-4l border-b border-white/20 border-r-2 border-r-[#364A9C] flex-shrink-0">
        <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'space-x-3'} rounded w-fit mx-auto`}>
          <div className={`${isCollapsed ? 'w-12l h-14 m-1l ' : 'h-18 m-2'} flex items-center justify-center`}>
            <img 
              src="/icon.svg" 
              alt="MELCOM Logo" 
              className="w-fulll h-full object-contain"
            />
            {!isCollapsed && <p className='text-gray-300 text-xl font-semibold'>Admin Portal</p>}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="p-4 space-y-6 overflow-y-auto flex-1">
        {navigationItems.map((section, sectionIndex) => (
          <div key={sectionIndex}>
            {!isCollapsed && (
              <h3 className="text-xs font-semibold text-white/70 tracking-wider mb-3">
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
                      {/* <Icon className="w-5 h-5 flex-shrink-0" /> */}
                      <span>
                      <Icon icon={item.icon} />
                      </span>
                      {!isCollapsed && <span>{item.name}</span>}
                    </NavLink>
                  </li>
                );
              })}
            </ul>

            {isCollapsed && <Divider className='bg-white w-full ml-2' orientation='horizontal' />}

          </div>
        ))}
      </nav>
    </div>
  );
};

export default Sidebar;
