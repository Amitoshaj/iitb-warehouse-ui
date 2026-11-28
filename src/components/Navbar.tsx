import React from 'react';
import { Activity } from 'lucide-react';


interface NavbarProps {
  title: string;
  isPolling?: boolean;
}

export const Navbar: React.FC<NavbarProps> = ({ title, isPolling = true }) => {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between shrink-0 shadow-sm">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">{title}</h2>
      </div>

      <div className="flex items-center gap-4">
        {isPolling && (
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-medium">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <span>Live Sync (5s)</span>
          </div>
        )}

        <div className="flex items-center gap-2 text-xs text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
          <Activity className="w-3.5 h-3.5 text-blue-600" />
          <span>System Healthy</span>
        </div>
      </div>
    </header>
  );
};
