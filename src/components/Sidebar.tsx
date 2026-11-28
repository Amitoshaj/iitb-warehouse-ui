import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Grid3X3,
  Truck,
  BarChart3,
  Users,
  LogOut,
  Building2,
  ShieldCheck,
  Wrench,
  Eye,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar: React.FC = () => {
  const { user, logout, canManageUsers, canViewAuditorDashboard } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard, show: true },
    { name: 'Warehouse Map', path: '/warehouse', icon: Grid3X3, show: true },
    { name: 'Shuttle Status', path: '/shuttle', icon: Truck, show: true },
    {
      name: 'Auditor Dashboard',
      path: '/auditor',
      icon: BarChart3,
      show: canViewAuditorDashboard,
    },
    {
      name: 'User Management',
      path: '/users',
      icon: Users,
      show: canManageUsers,
    },
  ];

  const getRoleBadge = (role?: string) => {
    switch (role) {
      case 'ADMIN':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-rose-500/20 text-rose-300 border border-rose-500/30">
            <ShieldCheck className="w-3 h-3" /> Admin
          </span>
        );
      case 'AUDITOR':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            <Eye className="w-3 h-3" /> Auditor
          </span>
        );
      case 'TECHNICIAN':
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            <Wrench className="w-3 h-3" /> Technician
          </span>
        );
    }
  };

  return (
    <aside className="w-64 bg-slate-900 text-slate-200 flex flex-col shrink-0 min-h-screen border-r border-slate-800">
      {/* Brand Header */}
      <div className="p-5 border-b border-slate-800 flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
          <Building2 className="w-6 h-6" />
        </div>
        <div>
          <h1 className="font-bold text-base text-white tracking-tight">IITB WMS</h1>
          <p className="text-xs text-slate-400 font-mono">Warehouse Ops v1.0</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
          Operations
        </div>
        {navItems
          .filter((item) => item.show)
          .map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              data-testid={`nav-${item.path.replace('/', '') || 'dashboard'}`}
              end={item.path === '/'}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              <item.icon className="w-4 h-4 shrink-0" />
              <span>{item.name}</span>
            </NavLink>
          ))}
      </nav>

      {/* User Information & Logout */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center justify-between mb-3">
          <div className="min-w-0 pr-2">
            <p className="text-sm font-semibold text-white truncate" data-testid="sidebar-username" title={user?.username}>
              {user?.username}
            </p>
            <div className="mt-1" data-testid="sidebar-role-badge">{getRoleBadge(user?.role)}</div>
          </div>
          <button
            onClick={handleLogout}
            data-testid="logout-button"
            title="Logout"
            className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
};
