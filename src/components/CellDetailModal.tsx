import React from 'react';
import { Location } from '../types';
import { X, Package, Barcode, Calendar, Hash, Layers, Trash2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface CellDetailModalProps {
  location: Location | null;
  onClose: () => void;
  onUnloadClick: (location: Location) => void;
}

export const CellDetailModal: React.FC<CellDetailModalProps> = ({
  location,
  onClose,
  onUnloadClick,
}) => {
  const { canLoadUnload } = useAuth();

  if (!location) return null;

  const pallet = location.current_pallet;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="font-mono text-lg font-bold bg-blue-600 px-2.5 py-1 rounded-lg">
              {location.code}
            </span>
            <div>
              <h3 className="font-bold text-base">Location Inspection</h3>
              <p className="text-xs text-slate-400">
                {location.is_transfer_point
                  ? 'Active Transfer Point'
                  : location.is_occupied
                  ? 'Occupied Storage Location'
                  : 'Empty Storage Location'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {location.is_transfer_point ? (
            <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-sm">
              <p className="font-semibold mb-1">A1 Transfer Point Notice</p>
              <p className="text-xs text-amber-800">
                A1 serves exclusively as the staging shuttle transfer point. Permanent pallet storage is strictly prohibited in this cell.
              </p>
            </div>
          ) : location.is_occupied && pallet ? (
            <div className="space-y-4">
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider block">
                      Product Name
                    </span>
                    <h4 className="text-base font-bold text-slate-900 mt-0.5">
                      {pallet.product_name}
                    </h4>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                    Active Stock
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-slate-200/80">
                  <div className="flex items-center gap-2">
                    <Hash className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <p className="text-[11px] text-slate-500 font-medium">Pallet Number</p>
                      <p className="text-xs font-mono font-bold text-slate-800">{pallet.pallet_number}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Barcode className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <p className="text-[11px] text-slate-500 font-medium">Barcode</p>
                      <p className="text-xs font-mono font-bold text-slate-800">{pallet.barcode}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <p className="text-[11px] text-slate-500 font-medium">Quantity</p>
                      <p className="text-xs font-bold text-slate-800">{pallet.quantity} units</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-blue-600 shrink-0" />
                    <div>
                      <p className="text-[11px] text-slate-500 font-medium">Loaded Time</p>
                      <p className="text-xs text-slate-800 font-mono">
                        {new Date(pallet.loaded_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {canLoadUnload && (
                <div className="pt-2">
                  <button
                    onClick={() => onUnloadClick(location)}
                    data-testid="modal-unload-button"
                    className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-semibold text-sm shadow-sm transition-all focus:ring-2 focus:ring-rose-500 focus:ring-offset-2"
                  >
                    <Trash2 className="w-4 h-4" /> Unload Pallet from {location.code}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="text-center py-6">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-3">
                <Package className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-bold text-slate-800">Storage Location is Free</h4>
              <p className="text-xs text-slate-500 mt-1">
                Cell {location.code} is unoccupied and ready to receive a pallet.
              </p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
