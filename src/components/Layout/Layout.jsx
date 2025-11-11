import React from 'react';
import { useGlobalContext } from '../../context/GlobalContext';
import Sidebar from './Sidebar';
import Header from './Header';

const Layout = ({ children }) => {
  const { user, sidebarCollapsed, toggleSidebar } = useGlobalContext();

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar isCollapsed={sidebarCollapsed} toggleSidebar={toggleSidebar} />
      
      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <Header toggleSidebar={toggleSidebar} user={user} />
        
        {/* Page Content */}
        <main className="flex-1 overflow-y-auto lg:p-6 p-2">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
