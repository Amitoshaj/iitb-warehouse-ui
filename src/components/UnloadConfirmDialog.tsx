import React, { useState } from 'react';
import { Location } from '../types';
import { palletsApi } from '../api/endpoints';
import { AlertTriangle, Loader2, Trash2 } from 'lucide-react';

interface UnloadConfirmDialogProps {
  location: Location | null;
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export const UnloadConfirmDialog: React.FC<UnloadConfirmDialogProps> = ({
  location,
  onClose,
  onSuccess,
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!location || !location.is_occupied || !location.current_pallet) return null;

  const pallet = location.current_pallet;

  const handleConfirmUnload = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await palletsApi.unload({ location_code: location.code });
      onSuccess(res.message);
      onClose();
    } catch (err: any) {
      const serverError = err.response?.data?.error || err.message || 'Failed to unload pallet.';
      setError(serverError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-md w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-6">
          <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
            <AlertTriangle className="w-6 h-6" />
          </div>

          <h3 className="text-lg font-bold text-slate-900 text-center">
            Confirm Pallet Unload
          </h3>
          <p className="text-xs text-slate-500 text-center mt-1">
            Are you sure you want to unload the pallet from storage cell{' '}
            <strong className="text-slate-800 font-mono">{location.code}</strong>?
          </p>

          {error && (
            <div className="mt-4 p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-lg">
              {error}
            </div>
          )}

          <div className="mt-4 p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500">Pallet Number:</span>
              <span className="font-mono font-bold text-slate-800">{pallet.pallet_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Barcode:</span>
              <span className="font-mono text-slate-800">{pallet.barcode}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Product:</span>
              <span className="font-medium text-slate-800">{pallet.product_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Quantity:</span>
              <span className="font-bold text-slate-800">{pallet.quantity} units</span>
            </div>
          </div>

          <p className="text-[11px] text-slate-400 text-center mt-3">
            Note: This action frees location {location.code} immediately without requiring a separate transfer point operation.
          </p>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              onClick={handleConfirmUnload}
              data-testid="confirm-unload-button"
              disabled={loading}
              className="flex items-center gap-2 px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Unloading...
                </>
              ) : (
                <>
                  <Trash2 className="w-4 h-4" /> Confirm Unload
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
