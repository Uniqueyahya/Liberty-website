import React, { useState, useEffect } from 'react';
import {
  Search,
  X,
  ArrowUpDown,
} from 'lucide-react';
import { api } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatPrice } from '../../utils/formatters';

export const AdminInventoryPage: React.FC = () => {
  const { success, error } = useToast();
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Stock Adjustment modal state
  const [adjustModalOpen, setAdjustModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [quantityChange, setQuantityChange] = useState<number>(10);
  const [adjustmentType, setAdjustmentType] = useState<string>('STOCK_IN');
  const [reason, setReason] = useState<string>('Stock intake from supplier');
  const [submitting, setSubmitting] = useState(false);

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/admin/inventory');
      if (res.data.data) {
        setData(res.data.data);
      }
    } catch (err: any) {
      error(err.message || 'Failed to fetch inventory');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleOpenAdjustModal = (product: any) => {
    setSelectedProduct(product);
    setQuantityChange(10);
    setAdjustmentType('STOCK_IN');
    setReason('Stock intake from supplier');
    setAdjustModalOpen(true);
  };

  const handleSaveAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProduct) return;

    try {
      setSubmitting(true);
      const changeVal = adjustmentType === 'STOCK_OUT' ? -Math.abs(quantityChange) : Math.abs(quantityChange);

      await api.post('/admin/inventory/adjust', {
        productId: selectedProduct.id,
        quantityChange: changeVal,
        type: adjustmentType,
        reason,
      });

      success(`Stock updated for ${selectedProduct.name}`);
      setAdjustModalOpen(false);
      fetchInventory();
    } catch (err: any) {
      error(err.message || 'Stock adjustment failed');
    } finally {
      setSubmitting(false);
    }
  };

  const products = (data?.products || []).filter((p: any) =>
    searchQuery
      ? p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.sku.toLowerCase().includes(searchQuery.toLowerCase())
      : true
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-extrabold text-2xl text-gray-900">
          Inventory Stock Control
        </h1>
        <p className="text-xs text-gray-500 mt-0.5">
          Monitor stock levels and record inventory adjustments
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-1">
          <span className="text-xs font-bold uppercase text-gray-500">Tracked SKUs</span>
          <p className="font-extrabold text-2xl text-gray-900">{data?.totalProducts || 0}</p>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-1">
          <span className="text-xs font-bold uppercase text-amber-600">Low Stock Warnings</span>
          <p className="font-extrabold text-2xl text-amber-700">{data?.lowStockCount || 0}</p>
        </div>

        <div className="bg-white p-4 rounded-lg border border-gray-200 space-y-1">
          <span className="text-xs font-bold uppercase text-red-600">Out of Stock</span>
          <p className="font-extrabold text-2xl text-red-700">{data?.outOfStockCount || 0}</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-3 rounded-md border border-gray-200 flex items-center gap-2">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter inventory by title or SKU..."
          className="w-full text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none"
        />
      </div>

      {/* Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase font-bold border-b border-gray-200">
                <th className="p-3.5">Product</th>
                <th className="p-3.5">SKU</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">In Stock</th>
                <th className="p-3.5">Status</th>
                <th className="p-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    Loading inventory records...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No matching items.
                  </td>
                </tr>
              ) : (
                products.map((p: any) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="p-3.5 font-bold text-gray-900">{p.name}</td>
                    <td className="p-3.5 font-mono text-gray-600">{p.sku}</td>
                    <td className="p-3.5 text-gray-600">{p.category?.name}</td>
                    <td className="p-3.5 font-bold text-gray-900">{p.stockQuantity}</td>
                    <td className="p-3.5">
                      <span
                        className={`px-2 py-0.5 rounded font-bold text-[10px] uppercase ${
                          p.stockQuantity === 0
                            ? 'bg-red-100 text-red-700'
                            : p.stockQuantity <= p.lowStockThreshold
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-green-100 text-green-700'
                        }`}
                      >
                        {p.stockQuantity === 0 ? 'Out of Stock' : p.stockQuantity <= p.lowStockThreshold ? 'Low Stock' : 'In Stock'}
                      </span>
                    </td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleOpenAdjustModal(p)}
                        className="px-3 py-1 bg-blue-50 text-[#1E40AF] hover:bg-blue-100 font-bold text-xs rounded ml-auto flex items-center gap-1"
                      >
                        <ArrowUpDown className="w-3 h-3" />
                        <span>Adjust</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Adjust Modal */}
      {adjustModalOpen && selectedProduct && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setAdjustModalOpen(false)} />
          <div className="relative bg-white rounded-lg max-w-md w-full p-6 border border-gray-200 z-10 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2 className="font-bold text-base text-gray-900">Adjust Stock</h2>
              <button onClick={() => setAdjustModalOpen(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="bg-[#F8F9FA] p-3 rounded border border-gray-100">
              <p className="font-bold text-gray-900">{selectedProduct.name}</p>
              <p className="text-gray-500">Current Balance: <strong>{selectedProduct.stockQuantity} units</strong></p>
            </div>

            <form onSubmit={handleSaveAdjustment} className="space-y-3">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Action Type</label>
                <select
                  value={adjustmentType}
                  onChange={(e) => setAdjustmentType(e.target.value)}
                  className="w-full p-2.5 rounded-md border border-gray-200 bg-white"
                >
                  <option value="STOCK_IN">STOCK IN (Add Units)</option>
                  <option value="STOCK_OUT">STOCK OUT (Deduct Units)</option>
                  <option value="ADJUSTMENT">MANUAL AUDIT RECONCILIATION</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Quantity Units</label>
                <input
                  type="number"
                  min="1"
                  required
                  value={quantityChange}
                  onChange={(e) => setQuantityChange(Number(e.target.value))}
                  className="w-full p-2.5 rounded-md border border-gray-200"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Reason / Note *</label>
                <input
                  type="text"
                  required
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="e.g. Received shipment batch"
                  className="w-full p-2.5 rounded-md border border-gray-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAdjustModalOpen(false)}
                  className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 rounded-md bg-[#1E40AF] text-white font-bold uppercase"
                >
                  {submitting ? 'Updating...' : 'Save Adjustment'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
