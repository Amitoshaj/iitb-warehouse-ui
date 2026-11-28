import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardApi, warehouseApi } from '../api/endpoints';
import { DashboardData, Location } from '../types';
import {
  Boxes,
  CheckCircle2,
  Package,
  Truck,
  History,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';

export const DashboardPage: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();


  const loadData = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const [dashData, locs] = await Promise.all([
        dashboardApi.getDashboard(),
        warehouseApi.getLocations(),
      ]);
      setData(dashData);
      setLocations(locs);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
    const interval = setInterval(() => {
      loadData(true);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500 text-sm">
        Loading warehouse dashboard metrics...
      </div>
    );
  }

  const summary = data?.summary;
  const shuttle = data?.shuttle;
  const recentLogs = data?.recent_activity || [];

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6 shadow-md border border-slate-700/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Industrial Warehouse Control</h2>
          <p className="text-slate-300 text-xs mt-1">
            Real-time telemetry, 25-cell rack monitoring, and AGV shuttle management.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/warehouse')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-blue-500/20"
          >
            <span>Open Warehouse Map</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* KPI Stats */}
      {summary && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
              <Boxes className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Storage Capacity</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{summary.total_capacity}</h3>
              <p className="text-[10px] text-slate-400 font-mono">24 Cells (Excl. A1)</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Available Cells</p>
              <h3 className="text-2xl font-bold text-emerald-600 mt-0.5">{summary.free_count}</h3>
              <p className="text-[10px] text-emerald-600 font-medium">Ready for loading</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Occupied Storage</p>
              <h3 className="text-2xl font-bold text-rose-600 mt-0.5">{summary.occupied_count}</h3>
              <p className="text-[10px] text-rose-600 font-medium">{summary.pallet_count} Pallets Stocked</p>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <TrendingUp className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-medium text-slate-500">Occupancy Rate</p>
              <h3 className="text-2xl font-bold text-slate-900 mt-0.5">{summary.occupancy_percentage}%</h3>
              <div className="w-24 bg-slate-200 rounded-full h-1.5 mt-1.5 overflow-hidden">
                <div
                  className="bg-blue-600 h-1.5 rounded-full"
                  style={{ width: `${Math.min(summary.occupancy_percentage, 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Two Column Layout: Mini Grid Preview & Shuttle / Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Mini Grid Preview */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-sm">Warehouse Grid Preview (5×5)</h3>
            <button
              onClick={() => navigate('/warehouse')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-800 flex items-center gap-1"
            >
              <span>Full Interactive Map</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* 5x5 Mini Matrix */}
          <div className="grid grid-cols-5 gap-2 max-w-lg mx-auto py-2">
            {locations.map((loc) => {
              const isA1 = loc.code === 'A1';
              const isOccupied = loc.is_occupied;

              return (
                <div
                  key={loc.code}
                  onClick={() => navigate('/warehouse')}
                  className={`h-14 rounded-lg border flex flex-col items-center justify-center cursor-pointer transition-all ${
                    isA1
                      ? 'border-amber-400 bg-amber-50 text-amber-900'
                      : isOccupied
                      ? 'border-rose-300 bg-rose-50 text-rose-800'
                      : 'border-emerald-300 bg-emerald-50 text-emerald-800'
                  }`}
                  title={`Cell ${loc.code}: ${isA1 ? 'Transfer Point' : isOccupied ? 'Occupied' : 'Free'}`}
                >
                  <span className="font-mono text-xs font-bold">{loc.code}</span>
                  <span className="text-[9px] uppercase font-semibold">
                    {isA1 ? 'A1' : isOccupied ? 'LOAD' : 'FREE'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Shuttle & Recent Activity */}
        <div className="space-y-6">
          {/* Shuttle Quick Widget */}
          {shuttle && (
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Shuttle Telemetry
                </span>
                <span className="px-2 py-0.5 rounded text-xs font-bold bg-blue-100 text-blue-800">
                  {shuttle.status}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <Truck className="w-6 h-6" />
                </div>
                <div>
                  <h4 className="font-mono font-bold text-slate-900 text-base">{shuttle.identifier}</h4>
                  <p className="text-xs text-slate-500">Autonomous Shuttle AGV</p>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-slate-100">
                <div className="flex justify-between items-center text-xs mb-1">
                  <span className="text-slate-500 font-medium">Battery Reserve</span>
                  <span className="font-bold text-slate-800">{shuttle.battery_percentage}%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                  <div
                    className={`h-2 rounded-full ${
                      shuttle.battery_percentage > 50
                        ? 'bg-emerald-500'
                        : shuttle.battery_percentage > 20
                        ? 'bg-amber-500'
                        : 'bg-rose-500'
                    }`}
                    style={{ width: `${shuttle.battery_percentage}%` }}
                  ></div>
                </div>
              </div>
            </div>
          )}

          {/* Recent Operations Log */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <div className="flex items-center justify-between mb-3">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
                <History className="w-3.5 h-3.5" /> Recent Operations
              </h4>
            </div>

            <div className="space-y-3">
              {recentLogs.length === 0 ? (
                <p className="text-xs text-slate-400 italic">No activity recorded yet.</p>
              ) : (
                recentLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex items-start justify-between text-xs pb-2 border-b border-slate-100 last:border-0"
                  >
                    <div>
                      <span
                        className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-bold mr-2 ${
                          log.action === 'LOAD'
                            ? 'bg-emerald-100 text-emerald-800'
                            : log.action === 'UNLOAD'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {log.action}
                      </span>
                      <span className="font-medium text-slate-800">
                        {log.details?.pallet_number || log.details?.location || log.action}
                      </span>
                    </div>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {new Date(log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
