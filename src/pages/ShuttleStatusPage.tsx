import React, { useState, useEffect } from 'react';
import { shuttleApi } from '../api/endpoints';
import { Shuttle } from '../types';
import { Truck, Zap, RefreshCw, Activity } from 'lucide-react';


export const ShuttleStatusPage: React.FC = () => {
  const [shuttle, setShuttle] = useState<Shuttle | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchShuttle = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const data = await shuttleApi.getStatus();
      setShuttle(data);
    } catch (err) {
      console.error('Error fetching shuttle status:', err);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  useEffect(() => {
    fetchShuttle();
    const interval = setInterval(() => {
      fetchShuttle(true);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900">Automated Guided Shuttle Telemetry</h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time status monitoring for autonomous pallet carrier unit.
          </p>
        </div>
        <button
          onClick={() => fetchShuttle()}
          className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors border border-slate-200"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh Telemetry
        </button>
      </div>

      {loading && !shuttle ? (
        <div className="bg-white p-12 rounded-2xl border border-slate-200 shadow-sm text-center text-sm text-slate-500">
          Loading shuttle telemetry records...
        </div>
      ) : shuttle ? (
        <div className="space-y-6">
          {/* Main Card */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-8 bg-slate-900 text-white flex flex-col md:flex-row md:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 rounded-2xl bg-blue-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 shrink-0">
                  <Truck className="w-9 h-9" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-2xl font-bold tracking-tight">{shuttle.identifier}</span>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      Online
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-1">Autonomous Storage & Retrieval System (ASRS) Shuttle</p>
                </div>
              </div>

              <div className="flex md:flex-col items-center md:items-end justify-between border-t md:border-t-0 border-slate-800 pt-4 md:pt-0">
                <span className="text-xs text-slate-400">Current Status</span>
                <span className="text-xl font-bold text-white mt-1 px-3 py-1 bg-slate-800 rounded-xl border border-slate-700">
                  {shuttle.status}
                </span>
              </div>
            </div>

            {/* Battery & Health Grid */}
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Battery Section */}
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-amber-500" />
                    <h3 className="font-bold text-slate-900 text-sm">Battery Subsystem</h3>
                  </div>
                  <span className="text-2xl font-bold font-mono text-slate-900">
                    {shuttle.battery_percentage}%
                  </span>
                </div>

                {/* Battery Gauge Bar */}
                <div className="w-full bg-slate-200 rounded-full h-4 overflow-hidden mb-3 p-0.5">
                  <div
                    className={`h-3 rounded-full transition-all duration-500 ${
                      shuttle.battery_percentage > 50
                        ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                        : shuttle.battery_percentage > 25
                        ? 'bg-gradient-to-r from-amber-500 to-amber-400'
                        : 'bg-gradient-to-r from-rose-500 to-rose-400'
                    }`}
                    style={{ width: `${shuttle.battery_percentage}%` }}
                  ></div>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-500 mt-2">
                  <span>Capacity: Nominal (48V Li-Ion)</span>
                  <span className="font-semibold text-emerald-600">Health: Excellent</span>
                </div>
              </div>

              {/* Specs & Operational Limits */}
              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-4">
                <div className="flex items-center gap-2 mb-2">
                  <Activity className="w-5 h-5 text-blue-600" />
                  <h3 className="font-bold text-slate-900 text-sm">Operational Specifications</h3>
                </div>

                <div className="space-y-2.5 text-xs">
                  <div className="flex justify-between pb-2 border-b border-slate-200">
                    <span className="text-slate-500">Max Payload:</span>
                    <span className="font-bold text-slate-800">1,200 kg</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-slate-200">
                    <span className="text-slate-500">Target Rack Rows:</span>
                    <span className="font-bold text-slate-800">Rows 1 to 5</span>
                  </div>
                  <div className="flex justify-between pb-2 border-b border-slate-200">
                    <span className="text-slate-500">Active Buffer Dock:</span>
                    <span className="font-mono font-bold text-slate-800">Location A1</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Last Telemetry Sync:</span>
                    <span className="font-mono text-slate-800">
                      {new Date(shuttle.updated_at).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
