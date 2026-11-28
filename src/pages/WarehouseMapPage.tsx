import React, { useState, useEffect } from 'react';
import { warehouseApi } from '../api/endpoints';
import { Location, WarehouseSummary } from '../types';
import { WarehouseGrid } from '../components/WarehouseGrid';
import { CellDetailModal } from '../components/CellDetailModal';
import { LoadPalletDialog } from '../components/LoadPalletDialog';
import { UnloadConfirmDialog } from '../components/UnloadConfirmDialog';
import { useAuth } from '../context/AuthContext';
import {
  CheckCircle2,
  Package,
  Plus,
  RefreshCw,
  AlertCircle,
  Check,
} from 'lucide-react';

export const WarehouseMapPage: React.FC = () => {
  const { canLoadUnload } = useAuth();

  const [locations, setLocations] = useState<Location[]>([]);
  const [summary, setSummary] = useState<WarehouseSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedLocation, setSelectedLocation] = useState<Location | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [isLoadOpen, setIsLoadOpen] = useState(false);
  const [isUnloadOpen, setIsUnloadOpen] = useState(false);
  const [targetLocation, setTargetLocation] = useState<Location | null>(null);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const fetchWarehouseData = async (isBackground = false) => {
    if (!isBackground) setLoading(true);
    try {
      const [locsData, sumData] = await Promise.all([
        warehouseApi.getLocations(),
        warehouseApi.getSummary(),
      ]);
      setLocations(locsData);
      setSummary(sumData);

      // Keep detail modal updated if open
      if (selectedLocation) {
        const updatedSelected = locsData.find((l) => l.code === selectedLocation.code);
        if (updatedSelected) {
          setSelectedLocation(updatedSelected);
        }
      }
    } catch (err: any) {
      console.error('Error fetching warehouse map data:', err);
    } finally {
      if (!isBackground) setLoading(false);
    }
  };

  // Initial fetch and 5-second polling interval
  useEffect(() => {
    fetchWarehouseData();

    const interval = setInterval(() => {
      fetchWarehouseData(true);
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const handleSelectLocation = (loc: Location) => {
    setSelectedLocation(loc);
    setIsDetailOpen(true);
  };

  const handleOpenLoad = (loc?: Location) => {
    setTargetLocation(loc || null);
    setIsLoadOpen(true);
  };

  const handleOpenUnload = (loc: Location) => {
    setTargetLocation(loc);
    setIsDetailOpen(false);
    setIsUnloadOpen(true);
  };

  const handleActionSuccess = (msg: string) => {
    setFeedback({ type: 'success', message: msg });
    fetchWarehouseData(true);
    setTimeout(() => {
      setFeedback(null);
    }, 4000);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Quick Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl font-bold text-slate-900">5×5 Warehouse Spatial Grid</h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time multi-operator warehouse layout. Polling active every 5 seconds.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchWarehouseData()}
            disabled={loading}
            className="flex items-center gap-2 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-semibold transition-colors border border-slate-200 disabled:opacity-60"
            title="Manual sync"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} /> Sync Now
          </button>

          {canLoadUnload && (
            <button
              onClick={() => handleOpenLoad()}
              data-testid="open-load-dialog-button"
              className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-sm shadow-blue-500/20 transition-all"
            >
              <Plus className="w-4 h-4" /> Load Pallet
            </button>
          )}
        </div>
      </div>

      {/* Feedback Toast */}
      {feedback && (
        <div
          data-testid="action-feedback-toast"
          className={`p-4 rounded-xl text-sm font-semibold flex items-center gap-2.5 transition-all animate-in fade-in ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border border-emerald-300 text-emerald-800'
              : 'bg-rose-50 border border-rose-300 text-rose-800'
          }`}
        >
          {feedback.type === 'success' ? (
            <Check className="w-5 h-5 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-5 h-5 text-rose-600 shrink-0" />
          )}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Summary KPI Cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-medium text-slate-500">Storage Capacity</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-bold text-slate-900">{summary.total_capacity}</span>
              <span className="text-[11px] text-slate-400 font-mono">Excl. A1</span>
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-medium text-emerald-700">Free Locations</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-bold text-emerald-600">{summary.free_count}</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-medium text-rose-700">Occupied Locations</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-bold text-rose-600">{summary.occupied_count}</span>
              <Package className="w-4 h-4 text-rose-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
            <span className="text-xs font-medium text-blue-700">Occupancy Rate</span>
            <div className="flex items-baseline justify-between mt-1">
              <span className="text-2xl font-bold text-blue-600">{summary.occupancy_percentage}%</span>
              <span className="text-[11px] font-semibold text-slate-400">{summary.pallet_count} Pallets</span>
            </div>
          </div>
        </div>
      )}

      {/* Main 5x5 Grid */}
      <WarehouseGrid
        locations={locations}
        onSelectLocation={handleSelectLocation}
        onLoadClick={(loc) => handleOpenLoad(loc)}
      />

      {/* Modals */}
      {isDetailOpen && selectedLocation && (
        <CellDetailModal
          location={selectedLocation}
          onClose={() => {
            setIsDetailOpen(false);
            setSelectedLocation(null);
          }}
          onUnloadClick={handleOpenUnload}
        />
      )}

      <LoadPalletDialog
        isOpen={isLoadOpen}
        preselectedLocation={targetLocation}
        availableLocations={locations}
        onClose={() => setIsLoadOpen(false)}
        onSuccess={handleActionSuccess}
      />

      {isUnloadOpen && targetLocation && (
        <UnloadConfirmDialog
          location={targetLocation}
          onClose={() => {
            setIsUnloadOpen(false);
            setTargetLocation(null);
          }}
          onSuccess={handleActionSuccess}
        />
      )}
    </div>
  );
};
