import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

export const Layout: React.FC = () => {
  const location = useLocation();

  const getPageTitle = (pathname: string): string => {
    switch (pathname) {
      case '/':
        return 'Warehouse Operations Dashboard';
      case '/warehouse':
        return 'Live 5×5 Warehouse Map';
      case '/shuttle':
        return 'Shuttle Telemetry & Battery Status';
      case '/auditor':
        return 'Auditor Compliance & Historical Analytics';
      case '/users':
        return 'User Management & Access Control';
      default:
        return 'Warehouse Management System';
    }
  };

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Navbar title={getPageTitle(location.pathname)} />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-7xl mx-auto">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};
