import React, { useState, useEffect } from 'react';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  X,
} from 'lucide-react';
import { api } from '../../services/api';
import { ProductDTO, CategoryDTO } from '@shared/types';
import { formatPrice } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

export const AdminProductsPage: React.FC = () => {
  const { success, error } = useToast();
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [categories, setCategories] = useState<CategoryDTO[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal State
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<ProductDTO | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [brand, setBrand] = useState('Liberty');
  const [categoryId, setCategoryId] = useState('');
  const [basePrice, setBasePrice] = useState<number>(0);
  const [compareAtPrice, setCompareAtPrice] = useState<number | ''>('');
  const [stockQuantity, setStockQuantity] = useState<number>(10);
  const [description, setDescription] = useState('');
  const [shortDescription, setShortDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [isFeatured, setIsFeatured] = useState(false);
  const [isBestSeller, setIsBestSeller] = useState(false);
  const [isNewArrival, setIsNewArrival] = useState(false);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes] = await Promise.all([
        api.get(`/admin/products?search=${encodeURIComponent(searchQuery)}`),
        api.get('/categories'),
      ]);

      if (prodRes.data.data?.products) {
        setProducts(prodRes.data.data.products);
      }
      if (catRes.data.data?.categories) {
        setCategories(catRes.data.data.categories);
      }
    } catch (err: any) {
      error(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [searchQuery]);

  const handleOpenCreateModal = () => {
    setEditingProduct(null);
    setName('');
    setSku(`LBT-${Math.random().toString(36).substring(2, 6).toUpperCase()}`);
    setBrand('Liberty');
    setCategoryId(categories[0]?.id || '');
    setBasePrice(10000);
    setCompareAtPrice('');
    setStockQuantity(20);
    setDescription('');
    setShortDescription('');
    setImageUrl('https://images.unsplash.com/photo-1580910051074-3eb694886505?w=700');
    setIsFeatured(false);
    setIsBestSeller(false);
    setIsNewArrival(true);
    setModalOpen(true);
  };

  const handleOpenEditModal = (prod: ProductDTO) => {
    setEditingProduct(prod);
    setName(prod.name);
    setSku(prod.sku);
    setBrand(prod.brand);
    setCategoryId(prod.categoryId);
    setBasePrice(prod.basePrice);
    setCompareAtPrice(prod.compareAtPrice || '');
    setStockQuantity(prod.stockQuantity);
    setDescription(prod.description);
    setShortDescription(prod.shortDescription || '');
    setImageUrl(prod.images?.[0]?.url || '');
    setIsFeatured(prod.isFeatured);
    setIsBestSeller(prod.isBestSeller);
    setIsNewArrival(prod.isNewArrival);
    setModalOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (!name.trim() || !sku.trim() || !categoryId) {
        error('Name, SKU, and Category are required');
        return;
      }

      const payload = {
        name,
        sku,
        brand,
        categoryId,
        basePrice: Number(basePrice),
        compareAtPrice: compareAtPrice ? Number(compareAtPrice) : null,
        stockQuantity: Number(stockQuantity),
        description,
        shortDescription,
        isFeatured,
        isBestSeller,
        isNewArrival,
        images: imageUrl ? [{ url: imageUrl, isPrimary: true }] : [],
      };

      if (editingProduct) {
        await api.put(`/admin/products/${editingProduct.id}`, payload);
        success('Product updated successfully');
      } else {
        await api.post('/admin/products', payload);
        success('Product created successfully');
      }

      setModalOpen(false);
      fetchProducts();
    } catch (err: any) {
      error(err.message || 'Failed to save product');
    }
  };

  const handleDeleteProduct = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) return;
    try {
      await api.delete(`/admin/products/${id}`);
      success('Product deleted successfully');
      fetchProducts();
    } catch (err: any) {
      error(err.message || 'Failed to delete product');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-extrabold text-2xl text-gray-900">
            Products Catalog ({products.length})
          </h1>
          <p className="text-xs text-gray-500 mt-0.5">
            Manage devices, accessories, pricing, and stock
          </p>
        </div>

        <button
          onClick={handleOpenCreateModal}
          className="px-4 py-2 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold text-xs uppercase tracking-wider transition-colors flex items-center gap-1.5 w-fit"
        >
          <Plus className="w-4 h-4" />
          <span>New Product</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="bg-white p-3 rounded-md border border-gray-200 flex items-center gap-2">
        <Search className="w-4 h-4 text-gray-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by title, SKU, brand..."
          className="w-full text-xs text-gray-900 placeholder:text-gray-400 focus:outline-none"
        />
      </div>

      {/* Products Table */}
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="bg-gray-50 text-gray-500 uppercase font-bold border-b border-gray-200">
                <th className="p-3.5">Product</th>
                <th className="p-3.5">SKU</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Price</th>
                <th className="p-3.5">Stock</th>
                <th className="p-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-400">
                    Loading catalog...
                  </td>
                </tr>
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No products found.
                  </td>
                </tr>
              ) : (
                products.map((p) => {
                  const img =
                    p.images?.[0]?.url ||
                    'https://images.unsplash.com/photo-1580910051074-3eb694886505?w=100';

                  return (
                    <tr key={p.id} className="hover:bg-gray-50">
                      <td className="p-3.5">
                        <div className="flex items-center gap-3">
                          <img
                            src={img}
                            alt=""
                            className="w-10 h-10 object-contain rounded bg-[#F8F9FA] p-1 border border-gray-200 shrink-0"
                          />
                          <div className="min-w-0 max-w-xs">
                            <p className="font-bold text-gray-900 truncate">{p.name}</p>
                            <p className="text-gray-400 text-[11px]">{p.brand}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3.5 font-mono font-bold text-gray-700">{p.sku}</td>
                      <td className="p-3.5 text-gray-600">{p.category?.name || 'General'}</td>
                      <td className="p-3.5 font-bold text-gray-900">{formatPrice(p.basePrice)}</td>
                      <td className="p-3.5">
                        <span
                          className={`px-2 py-0.5 rounded font-bold text-[11px] ${
                            p.stockQuantity <= 0
                              ? 'bg-red-100 text-red-700'
                              : p.stockQuantity <= p.lowStockThreshold
                              ? 'bg-amber-100 text-amber-700'
                              : 'bg-green-100 text-green-700'
                          }`}
                        >
                          {p.stockQuantity} units
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEditModal(p)}
                            className="p-1.5 text-gray-500 hover:text-[#1E40AF] rounded hover:bg-gray-100"
                            title="Edit product"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteProduct(p.id, p.name)}
                            className="p-1.5 text-gray-500 hover:text-red-600 rounded hover:bg-gray-100"
                            title="Delete product"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setModalOpen(false)} />
          <div className="relative bg-white rounded-lg max-w-2xl w-full p-6 border border-gray-200 z-10 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <h2 className="font-bold text-base text-gray-900">
                {editingProduct ? 'Edit Product' : 'Create New Product'}
              </h2>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-700">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="space-y-3 max-h-[75vh] overflow-y-auto pr-1 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full p-2.5 rounded-md border border-gray-200 focus:outline-none focus:border-[#1E40AF]"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">SKU *</label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value.toUpperCase())}
                    className="w-full p-2.5 rounded-md border border-gray-200 font-mono"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Brand</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    className="w-full p-2.5 rounded-md border border-gray-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Category *</label>
                  <select
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    className="w-full p-2.5 rounded-md border border-gray-200 bg-white"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Base Price (₦) *</label>
                  <input
                    type="number"
                    required
                    value={basePrice}
                    onChange={(e) => setBasePrice(Number(e.target.value))}
                    className="w-full p-2.5 rounded-md border border-gray-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Compare Strike Price (₦)</label>
                  <input
                    type="number"
                    value={compareAtPrice}
                    onChange={(e) => setCompareAtPrice(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2.5 rounded-md border border-gray-200"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-700 mb-1">Stock Quantity *</label>
                  <input
                    type="number"
                    required
                    value={stockQuantity}
                    onChange={(e) => setStockQuantity(Number(e.target.value))}
                    className="w-full p-2.5 rounded-md border border-gray-200"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">Primary Image URL</label>
                  <input
                    type="url"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full p-2.5 rounded-md border border-gray-200"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block font-bold text-gray-700 mb-1">Full Description</label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full p-2.5 rounded-md border border-gray-200"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-2 border-t border-gray-100">
                <label className="flex items-center gap-2 font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(e) => setIsFeatured(e.target.checked)}
                    className="rounded text-[#1E40AF]"
                  />
                  <span>Featured</span>
                </label>
                <label className="flex items-center gap-2 font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isBestSeller}
                    onChange={(e) => setIsBestSeller(e.target.checked)}
                    className="rounded text-[#1E40AF]"
                  />
                  <span>Best Seller</span>
                </label>
                <label className="flex items-center gap-2 font-semibold text-gray-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isNewArrival}
                    onChange={(e) => setIsNewArrival(e.target.checked)}
                    className="rounded text-[#1E40AF]"
                  />
                  <span>New Arrival</span>
                </label>
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-md bg-[#1E40AF] hover:bg-[#1E3A8A] text-white font-bold uppercase tracking-wider"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
