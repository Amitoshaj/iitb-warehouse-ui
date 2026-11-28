import React from 'react';
import { Location } from '../types';
import { CheckCircle2, Package, ArrowLeftRight, PlusCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface WarehouseGridProps {
  locations: Location[];
  onSelectLocation: (location: Location) => void;
  onLoadClick?: (location: Location) => void;
}

export const WarehouseGrid: React.FC<WarehouseGridProps> = ({
  locations,
  onSelectLocation,
  onLoadClick,
}) => {
  const { canLoadUnload } = useAuth();
  const columns = ['A', 'B', 'C', 'D', 'E'];
  const rows = [1, 2, 3, 4, 5];

  // Helper to find location object by code
  const getLocation = (code: string): Location | undefined => {
    return locations.find((l) => l.code === code);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 overflow-x-auto">
      {/* Legend */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-100">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-emerald-500 ring-2 ring-emerald-200"></span>
            <span className="text-xs font-semibold text-slate-700">Free Storage Location</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-rose-500 ring-2 ring-rose-200"></span>
            <span className="text-xs font-semibold text-slate-700">Occupied Storage Location</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-3.5 h-3.5 rounded bg-amber-500 ring-2 ring-amber-200"></span>
            <span className="text-xs font-semibold text-slate-700">A1 Transfer Point (Non-Storage)</span>
          </div>
        </div>

        <div className="text-xs text-slate-500">
          Grid: 5×5 (25 cells) • Storage Capacity: 24
        </div>
      </div>

      {/* 5x5 Grid Table */}
      <div className="min-w-[650px]">
        {/* Column Headers (A to E) */}
        <div className="grid grid-cols-6 gap-3 mb-2 text-center">
          <div className="text-xs font-bold text-slate-400 py-1">Row \ Col</div>
          {columns.map((col) => (
            <div
              key={col}
              className="text-xs font-bold uppercase tracking-wider text-slate-700 bg-slate-100 py-1.5 rounded-lg border border-slate-200"
            >
              Column {col}
            </div>
          ))}
        </div>

        {/* Rows (1 to 5) */}
        <div className="space-y-3">
          {rows.map((row) => (
            <div key={row} className="grid grid-cols-6 gap-3">
              {/* Row Header */}
              <div className="flex items-center justify-center text-xs font-bold text-slate-700 bg-slate-100 rounded-lg border border-slate-200">
                Row {row}
              </div>

              {/* Columns A-E for this row */}
              {columns.map((col) => {
                const code = `${col}${row}`;
                const loc = getLocation(code);

                if (!loc) {
                  return (
                    <div
                      key={code}
                      className="h-28 rounded-xl border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center text-xs text-slate-400"
                    >
                      {code}
                    </div>
                  );
                }

                // A1: Transfer Point
                if (loc.is_transfer_point) {
                  return (
                    <div
                      key={code}
                      data-testid={`cell-${code}`}
                      className="h-28 rounded-xl border-2 border-amber-400 bg-amber-50 p-3 flex flex-col justify-between shadow-sm hover:shadow transition-all relative overflow-hidden"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-base text-amber-900 bg-amber-200/80 px-2 py-0.5 rounded">
                          {code}
                        </span>
                        <ArrowLeftRight className="w-5 h-5 text-amber-700" />
                      </div>
                      <div>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-amber-200 text-amber-900">
                          TRANSFER POINT
                        </span>
                        <p className="text-[10px] text-amber-800 mt-1 font-medium">Non-storage buffer</p>
                      </div>
                    </div>
                  );
                }

                // Occupied Storage Location
                if (loc.is_occupied) {
                  const pallet = loc.current_pallet;
                  return (
                    <div
                      key={code}
                      data-testid={`cell-${code}`}
                      onClick={() => onSelectLocation(loc)}
                      className="h-28 rounded-xl border-2 border-rose-300 bg-rose-50/80 hover:bg-rose-100/80 p-3 flex flex-col justify-between cursor-pointer shadow-sm hover:shadow-md transition-all group"
                      title={`Occupied cell ${code}. Click to inspect pallet details.`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono font-bold text-base text-rose-900 bg-rose-200/80 px-2 py-0.5 rounded">
                          {code}
                        </span>
                        <span className="flex items-center gap-1 text-[11px] font-bold uppercase px-1.5 py-0.5 rounded bg-rose-200 text-rose-800">
                          <Package className="w-3.5 h-3.5" /> OCCUPIED
                        </span>
                      </div>

                      <div className="mt-1">
                        <p className="text-xs font-bold text-rose-950 truncate font-mono" title={pallet?.pallet_number}>
                          {pallet?.pallet_number || 'Pallet Loaded'}
                        </p>
                        <p className="text-[11px] text-rose-800 truncate" title={pallet?.product_name}>
                          {pallet?.product_name || 'Stock Item'}
                        </p>
                        <p className="text-[10px] text-rose-700 font-semibold mt-0.5">
                          Qty: {pallet?.quantity || 1}
                        </p>
                      </div>
                    </div>
                  );
                }

                // Free Storage Location
                return (
                  <div
                    key={code}
                    data-testid={`cell-${code}`}
                    onClick={() => {
                      if (canLoadUnload && onLoadClick) {
                        onLoadClick(loc);
                      } else {
                        onSelectLocation(loc);
                      }
                    }}
                    className="h-28 rounded-xl border-2 border-emerald-300 bg-emerald-50/60 hover:bg-emerald-100/70 p-3 flex flex-col justify-between cursor-pointer shadow-sm hover:shadow-md transition-all group"
                    title={canLoadUnload ? `Free cell ${code}. Click to load pallet.` : `Free cell ${code}.`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-base text-emerald-900 bg-emerald-200/80 px-2 py-0.5 rounded">
                        {code}
                      </span>
                      <span className="flex items-center gap-1 text-[11px] font-bold uppercase px-1.5 py-0.5 rounded bg-emerald-200 text-emerald-800">
                        <CheckCircle2 className="w-3.5 h-3.5" /> FREE
                      </span>
                    </div>

                    <div className="mt-2 flex items-center justify-between text-emerald-700">
                      <span className="text-[11px] font-medium">Available</span>
                      {canLoadUnload && (
                        <span className="text-[11px] font-bold inline-flex items-center gap-1 text-emerald-800 bg-emerald-200/70 px-2 py-1 rounded group-hover:bg-emerald-300/80 transition-colors">
                          <PlusCircle className="w-3 h-3" /> Load
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
