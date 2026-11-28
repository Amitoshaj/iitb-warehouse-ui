import React, { useState, useEffect } from 'react';
import { dashboardApi, warehouseApi, palletsApi } from '../api/endpoints';
import { WarehouseSummary, WarehouseHistory, Pallet } from '../types';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import {
  ShieldCheck,
  Package,
  CheckCircle2,
  FileSpreadsheet,
} from 'lucide-react';

export const AuditorDashboardPage: React.FC = () => {
  const [summary, setSummary] = useState<WarehouseSummary | null>(null);
  const [history, setHistory] = useState<WarehouseHistory[]>([]);
  const [pallets, setPallets] = useState<Pallet[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAuditorData = async () => {
    setLoading(true);
    try {
      const [sumData, histData, palletList] = await Promise.all([
        warehouseApi.getSummary(),
        dashboardApi.getHistory(),
        palletsApi.list(),
      ]);
      setSummary(sumData);
      setHistory(histData);
      setPallets(palletList);
    } catch (err) {
      console.error('Error fetching auditor metrics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAuditorData();
  }, []);

  // Format historical data for Recharts
  const chartData = history.map((item) => ({
    date: new Date(item.date).toLocaleDateString([], { month: 'short', day: 'numeric' }),
    occupancy_pct: item.occupancy_percentage,
    occupied_count: item.occupied_count,
    free_count: item.free_count,
  }));

  if (loading && !summary) {
    return (
      <div className="flex items-center justify-center h-64 text-slate-500 text-sm">
        Loading auditor compliance analytics...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-indigo-50 text-indigo-700 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h2 className="text-xl font-bold text-slate-900">Auditor Compliance & Historical Analytics</h2>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Official 7-day warehouse audit report, storage capacity utilization, and pallet stock traceability.
          </p>
        </div>

        <div className="px-3.5 py-1.5 bg-indigo-50 border border-indigo-200 text-indigo-800 rounded-xl text-xs font-semibold">
          Audit Period: Last 7 Days
        </div>
      </div>

      {/* KPI Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Total Storage Capacity</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-bold text-slate-900">{summary.total_capacity}</span>
              <span className="text-[11px] text-slate-400 font-mono">24 Max</span>
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-medium text-rose-700">Currently Occupied</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-bold text-rose-600">{summary.occupied_count}</span>
              <Package className="w-4 h-4 text-rose-500" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-medium text-emerald-700">Available Storage</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-bold text-emerald-600">{summary.free_count}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
          </div>

          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <span className="text-xs font-medium text-blue-700">Occupancy Percentage</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-bold text-blue-600">{summary.occupancy_percentage}%</span>
              <span className="text-[11px] font-semibold text-slate-400">{summary.pallet_count} Pallets</span>
            </div>
          </div>
        </div>
      )}

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 7-Day Occupancy Trend */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">7-Day Occupancy Rate Trend</h3>
              <p className="text-xs text-slate-400">Percentage of rack capacity utilized</p>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700">
              Metric: Occupancy %
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOccupancy" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563eb" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#2563eb" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} unit="%" />
                <Tooltip
                  formatter={(value: any) => [`${value}%`, 'Occupancy Rate']}
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Area
                  type="monotone"
                  dataKey="occupancy_pct"
                  stroke="#2563eb"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorOccupancy)"
                  name="Occupancy %"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 7-Day Storage Utilization: Free vs Occupied */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-sm">7-Day Capacity Allocation (Cells)</h3>
              <p className="text-xs text-slate-400">Occupied vs. Free storage cells (Total 24)</p>
            </div>
            <span className="text-xs font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
              Rack Capacity
            </span>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis domain={[0, 24]} tick={{ fontSize: 11 }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0' }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="occupied_count" name="Occupied Cells" fill="#dc2626" radius={[4, 4, 0, 0]} />
                <Bar dataKey="free_count" name="Free Cells" fill="#16a34a" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Pallet Inventory Stock Ledger */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-blue-600" />
            <h3 className="font-bold text-slate-900 text-base">Active Stored Pallet Ledger</h3>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {pallets.length} Pallets Currently in Warehouse Stock
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 font-semibold uppercase tracking-wider border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">Pallet #</th>
                <th className="px-6 py-3.5">Barcode</th>
                <th className="px-6 py-3.5">Product Name</th>
                <th className="px-6 py-3.5">Quantity</th>
                <th className="px-6 py-3.5">Location</th>
                <th className="px-6 py-3.5">Loaded Timestamp</th>
                <th className="px-6 py-3.5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pallets.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-slate-400 italic">
                    No active pallets in storage.
                  </td>
                </tr>
              ) : (
                pallets.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-3.5 font-mono font-bold text-slate-900">{p.pallet_number}</td>
                    <td className="px-6 py-3.5 font-mono text-slate-600">{p.barcode}</td>
                    <td className="px-6 py-3.5 font-medium text-slate-800">{p.product_name}</td>
                    <td className="px-6 py-3.5 font-bold text-slate-900">{p.quantity} units</td>
                    <td className="px-6 py-3.5">
                      <span className="font-mono font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-800 border border-blue-200">
                        {p.location_code || 'Rack'}
                      </span>
                    </td>
                    <td className="px-6 py-3.5 text-slate-500">
                      {new Date(p.loaded_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                    </td>
                    <td className="px-6 py-3.5">
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                        Stored
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
