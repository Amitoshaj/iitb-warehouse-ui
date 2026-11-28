import React, { useState, useEffect } from 'react';
import { Location, LoadPalletRequest } from '../types';
import { palletsApi } from '../api/endpoints';
import { X, PlusCircle, AlertCircle, Loader2 } from 'lucide-react';

interface LoadPalletDialogProps {
  isOpen: boolean;
  preselectedLocation?: Location | null;
  availableLocations: Location[];
  onClose: () => void;
  onSuccess: (message: string) => void;
}

export const LoadPalletDialog: React.FC<LoadPalletDialogProps> = ({
  isOpen,
  preselectedLocation,
  availableLocations,
  onClose,
  onSuccess,
}) => {
  const [formData, setFormData] = useState<LoadPalletRequest>({
    pallet_number: '',
    barcode: '',
    product_name: '',
    quantity: 1,
    destination: '',
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Available free locations (excluding transfer point A1 and occupied cells)
  const freeLocations = availableLocations.filter(
    (loc) => !loc.is_transfer_point && !loc.is_occupied
  );

  useEffect(() => {
    if (isOpen) {
      setError(null);
      const defaultDest = preselectedLocation && !preselectedLocation.is_transfer_point && !preselectedLocation.is_occupied
        ? preselectedLocation.code
        : freeLocations[0]?.code || '';

      // Auto-generate realistic demo values if empty
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      setFormData({
        pallet_number: `PLT-${randomSuffix}`,
        barcode: `BC-${randomSuffix * 2}`,
        product_name: '',
        quantity: 50,
        destination: defaultDest,
      });
    }
  }, [isOpen, preselectedLocation]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validations
    if (!formData.pallet_number.trim()) {
      setError('Pallet number is required.');
      return;
    }
    if (!formData.barcode.trim()) {
      setError('Barcode is required.');
      return;
    }
    if (!formData.product_name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!formData.quantity || formData.quantity <= 0) {
      setError('Quantity must be greater than zero.');
      return;
    }
    if (!formData.destination) {
      setError('Please select a valid destination storage location.');
      return;
    }
    if (formData.destination.toUpperCase() === 'A1') {
      setError('A1 is the transfer point and cannot be used for storage.');
      return;
    }

    try {
      setLoading(true);
      const res = await palletsApi.load({
        ...formData,
        destination: formData.destination.toUpperCase(),
        quantity: Number(formData.quantity),
      });
      onSuccess(res.message);
      onClose();
    } catch (err: any) {
      const serverError = err.response?.data?.error || err.response?.data?.message || err.message || 'Failed to load pallet.';
      setError(typeof serverError === 'object' ? JSON.stringify(serverError) : serverError);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl border border-slate-200 max-w-lg w-full overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="bg-slate-900 text-white px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <PlusCircle className="w-5 h-5 text-emerald-400" />
            <h3 className="font-bold text-base">Load New Pallet into Warehouse</h3>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Pallet Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                data-testid="load-pallet-number-input"
                value={formData.pallet_number}
                onChange={(e) => setFormData({ ...formData, pallet_number: e.target.value })}
                placeholder="e.g. PLT-1088"
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Barcode <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                data-testid="load-barcode-input"
                value={formData.barcode}
                onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                placeholder="e.g. BC-99401"
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 font-mono focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Product / Item Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              data-testid="load-product-name-input"
              value={formData.product_name}
              onChange={(e) => setFormData({ ...formData, product_name: e.target.value })}
              placeholder="e.g. Lithium-Ion Battery Pack 48V"
              required
              className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Quantity (Positive Integer) <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                data-testid="load-quantity-input"
                value={formData.quantity}
                onChange={(e) => setFormData({ ...formData, quantity: parseInt(e.target.value, 10) || 0 })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Destination Cell <span className="text-rose-500">*</span>
              </label>
              <select
                data-testid="load-destination-select"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                required
                className="w-full px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm font-bold text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="">-- Choose Storage Location --</option>
                {freeLocations.map((loc) => (
                  <option key={loc.code} value={loc.code}>
                    Location {loc.code} (Free)
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Footer Actions */}
          <div className="pt-4 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              data-testid="submit-load-pallet-button"
              disabled={loading || freeLocations.length === 0}
              className="flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-sm font-bold shadow-sm transition-all disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" /> Loading Pallet...
                </>
              ) : (
                <>
                  <PlusCircle className="w-4 h-4" /> Confirm & Load
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
