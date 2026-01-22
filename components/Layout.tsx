
import React from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { User } from '../types';
import Sidebar from './Sidebar';

interface LayoutProps {
  user: User;
  onLogout: () => void;
}

const Layout: React.FC<LayoutProps> = ({ user, onLogout }) => {
  return (
    <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900">
      {/* Sidebar - Fixed on desktop, scrollable content */}
      <Sidebar user={user} onLogout={onLogout} />

      {/* Main Content Area */}
      <main className="flex-1 ml-0 lg:ml-72 p-4 lg:p-8 transition-all duration-300">
        <div className="max-w-6xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default Layout;
