
import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { User } from '../types';
import {
  LayoutDashboard,
  CheckSquare,
  Building2,
  FileQuestion,
  UserCircle,
  LogOut,
  Bell
} from 'lucide-react';

interface SidebarProps {
  user: User;
  onLogout: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ user, onLogout }) => {
  const location = useLocation();

  const navItems = [
    { label: 'Feed', icon: <LayoutDashboard size={20} />, path: '/' },
    { label: 'Minhas Tarefas', icon: <CheckSquare size={20} />, path: '/tasks' },
    { label: 'Departamentos', icon: <Building2 size={20} />, path: '/departments' },
    { label: 'Requisições', icon: <FileQuestion size={20} />, path: '/requests' },
    { label: 'Perfil', icon: <UserCircle size={20} />, path: '/profile' },
  ];

  const isActive = (path: string) => location.pathname === path;

  return (
    <aside className="fixed top-0 left-0 h-screen w-72 bg-white dark:bg-slate-800 border-r border-slate-200 dark:border-slate-700 hidden lg:flex flex-col z-40">
      {/* Brand */}
      <div className="p-6 border-b border-slate-100 dark:border-slate-700">
        <div className="flex items-center gap-3">
          <img src="/logo.jpeg" alt="BahiaPrev" className="w-8 h-8 rounded object-cover" />
          <span className="text-xl font-bold text-slate-900 dark:text-white tracking-tight">BahiaPrev</span>
        </div>
      </div>

      {/* User Info Section */}
      <div className="p-6 border-b border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="flex items-center gap-3">
          <img
            src={user.profilePicture || `https://picsum.photos/seed/${user.id}/100`}
            alt={user.name}
            className="w-12 h-12 rounded-full object-cover border-2 border-white dark:border-slate-600 shadow-sm"
          />
          <div className="flex flex-col min-w-0">
            <span className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.name}</span>
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium truncate uppercase tracking-wider">{user.department}</span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-6 px-3 space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive(item.path)
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-400 shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
              }`}
          >
            <span className={`${isActive(item.path) ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300'}`}>
              {item.icon}
            </span>
            {item.label}
          </Link>
        ))}
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-slate-100 dark:border-slate-700">
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/10 transition-colors"
        >
          <LogOut size={20} />
          Sair do Sistema
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
