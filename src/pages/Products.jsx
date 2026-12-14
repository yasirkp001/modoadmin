import { apiErrorMessage } from '../api/errors';
import { useState, useEffect } from 'react';
import apiClient, { getImageUrl } from '../api/client';

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showModal, setShowModal] = useState(false);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/products');
      const data = response.data.products || response.data || [];
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      setLoadError(true);
      console.error('Error fetching products:', error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFeatured = async (productId, currentStatus) => {
    try {
      await apiClient.patch(`/api/products/${productId}`, {
        featured: !currentStatus
      });
      fetchProducts();
    } catch (error) {
      console.error('Error updating product:', error);
      alert('Failed to update product');
    }
  };

  const handleDelete = async (productId, productName) => {
    if (window.confirm(`Are you sure you want to delete "${productName}"?`)) {
      try {
        await apiClient.delete(`/api/products/${productId}`);
        fetchProducts();
      } catch (error) {
        console.error('Error deleting product:', error);
        alert('Failed to delete product');
      }
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingProduct(null);
    setShowModal(true);
  };

  if (loadError) return (
    <div className="min-h-screen bg-black text-white">
      <main className="p-8" role="alert">Couldn’t load products. <button className="underline" onClick={() => window.location.reload()}>Try again</button></main>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-black text-white">
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-white"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <div className="p-4 md:p-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
          <h1 className="text-3xl font-bold">Products</h1>
          <button
            onClick={handleAdd}
            className="px-6 py-2 bg-white hover:bg-gray-200 text-black rounded font-medium"
          >
            Add Product
          </button>
        </div>

        <div className="bg-[#1a1a1a] rounded-lg overflow-hidden">
          {products.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              No products found
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-900">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Image</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Price</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Stock</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Featured</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-400 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-800">
                  {products.map((product) => (
                    <tr key={product.id} className="hover:bg-gray-900">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <img
                          src={getImageUrl(product.imageUrl || product.image)}
                          alt={product.name}
                          className="w-12 h-12 object-cover rounded bg-gray-800"
                          onError={e => { e.target.style.display='none' }}
                        />
                      </td>
                      <td className="px-6 py-4 font-medium">{product.name}</td>
                      <td className="px-6 py-4 text-sm text-gray-400 capitalize">{product.category}</td>
                      <td className="px-6 py-4 font-medium">${product.price?.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 text-xs font-medium rounded ${
                          product.inStock || product.stock > 0
                            ? 'bg-white text-black'
                            : 'bg-gray-700 text-gray-300'
                        }`}>
                          {product.inStock || product.stock > 0 ? 'In Stock' : 'Out of Stock'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleToggleFeatured(product.id, product.featured)}
                          className={`px-3 py-1 text-xs font-medium rounded transition-colors ${
                            product.featured
                              ? 'bg-yellow-500 text-black hover:bg-yellow-400'
                              : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                          }`}
                        >
                          {product.featured ? '⭐ Featured' : 'Not Featured'}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={() => handleEdit(product)}
                          className="px-3 py-1 bg-white hover:bg-gray-200 text-black text-sm rounded font-medium mr-2"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(product.id, product.name)}
                          className="px-3 py-1 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded font-medium"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Product Modal */}
        {showModal && (
          <ProductModal
            product={editingProduct}
            onClose={() => {
              setShowModal(false);
              setEditingProduct(null);
            }}
            onSave={() => {
              setShowModal(false);
              setEditingProduct(null);
              fetchProducts();
            }}
          />
        )}
      </div>
    </div>
  );
}

// Product Modal Component
function ProductModal({ product, onClose, onSave }) {
  const [formData, setFormData] = useState({
    name: product?.name || '',
    description: product?.description || '',
    category: product?.category || 'mattress',
    price: product?.price || '',
    imageUrl: product?.imageUrl || '',
    inStock: product?.inStock !== undefined ? product.inStock : true,
    featured: product?.featured || false,
    dimensions: product?.dimensions || '',
    materials: product?.materials || '',
    layerLabel: product?.layerLabel || '',
    layers: Array.isArray(product?.layers) ? product.layers : []
  });
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(getImageUrl(product?.imageUrl) || '');
  const [uploading, setUploading] = useState(false);

  const updateLayer = (index, key, value) => {
    setFormData({
      ...formData,
      layers: formData.layers.map((layer, i) => (i === index ? { ...layer, [key]: value } : layer)),
    });
  };
  const addLayer = () => {
    setFormData({ ...formData, layers: [...formData.layers, { name: '', color: '#D8C4B8' }] });
  };
  const removeLayer = (index) => {
    setFormData({ ...formData, layers: formData.layers.filter((_, i) => i !== index) });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      
      // Check file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size should be less than 5MB');
        return;
      }

      setImageFile(file);
      
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const uploadImage = async () => {
    if (!imageFile) return null;

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const response = await apiClient.post('/api/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data.imageUrl;
    } catch (error) {
      console.error('Error uploading image:', error);
      throw new Error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let imageUrl = formData.imageUrl;
      
      // Upload image if a new file was selected
      if (imageFile) {
        imageUrl = await uploadImage();
      }

      const dataToSave = {
        ...formData,
        price: undefined, // price field removed from the form; leave any stored price untouched
        layers: formData.layers
          .map((layer) => ({ ...layer, name: layer.name.trim() }))
          .filter((layer) => layer.name !== ''),
        imageUrl: imageUrl || formData.imageUrl
      };

      if (product) {
        // Update existing product
        await apiClient.put(`/api/products/${product.id}`, dataToSave);
      } else {
        // Create new product
        await apiClient.post('/api/products', dataToSave);
      }
      onSave();
    } catch (error) {
      console.error('Error saving product:', error);
      alert(apiErrorMessage(error, 'Failed to save product'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="bg-[#1a1a1a] rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">
              {product ? 'Edit Product' : 'Add New Product'}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-white"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Product Name *</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-2 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Description *</label>
              <textarea
                required
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full px-4 py-2 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Category *</label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white"
                >
                  <option value="mattress">Mattress</option>
                  <option value="bed-frame">Bed Frame</option>
                  <option value="bedding">Bedding</option>
                  <option value="furniture">Furniture</option>
                </select>
              </div>

            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Product Image</label>
              
              {/* Image Preview */}
              {imagePreview && (
                <div className="mb-3">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-32 h-32 object-cover rounded border-2 border-gray-700"
                  />
                </div>
              )}

              {/* File Upload Button */}
              <div className="flex gap-2">
                <label className="flex-1 cursor-pointer">
                  <div className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-center transition-colors">
                    📸 {imageFile ? 'Change Image' : 'Upload from Phone/Computer'}
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handleImageChange}
                    className="hidden"
                  />
                </label>
              </div>

              {imageFile && (
                <p className="text-sm text-green-400 mt-2">✓ {imageFile.name} selected</p>
              )}

              {/* OR Manual URL */}
              <div className="mt-3">
                <p className="text-xs text-gray-400 mb-2">Or enter image URL manually:</p>
                <input
                  type="text"
                  value={formData.imageUrl}
                  onChange={(e) => {
                    setFormData({ ...formData, imageUrl: e.target.value });
                    setImagePreview(getImageUrl(e.target.value));
                    setImageFile(null);
                  }}
                  placeholder="/Untitled-Design-1-.png"
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Layer Construction (mattresses)</label>
              <input
                type="text"
                value={formData.layerLabel}
                onChange={(e) => setFormData({ ...formData, layerLabel: e.target.value })}
                placeholder="Cloud Top Super Soft"
                className="w-full px-4 py-2 mb-3 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white"
              />
              <div className="space-y-2">
                {formData.layers.map((layer, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <span className="text-gray-400 text-sm w-6">{i + 1}.</span>
                    <input
                      type="color"
                      value={layer.color}
                      onChange={(e) => updateLayer(i, 'color', e.target.value)}
                      className="h-10 w-12 bg-black border border-gray-700 rounded cursor-pointer"
                      aria-label={`Colour for layer ${i + 1}`}
                    />
                    <input
                      type="text"
                      value={layer.name}
                      onChange={(e) => updateLayer(i, 'name', e.target.value)}
                      placeholder="e.g. Super soft foam"
                      className="flex-1 px-4 py-2 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white"
                    />
                    <button
                      type="button"
                      onClick={() => removeLayer(i)}
                      className="px-3 py-2 text-red-400 hover:text-red-300"
                      aria-label={`Remove layer ${i + 1}`}
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={addLayer}
                className="mt-3 px-4 py-2 border border-gray-600 text-white rounded hover:bg-gray-800 text-sm"
              >
                + Add layer
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Dimensions</label>
                <input
                  type="text"
                  value={formData.dimensions}
                  onChange={(e) => setFormData({ ...formData, dimensions: e.target.value })}
                  placeholder="160x200cm"
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Materials</label>
                <input
                  type="text"
                  value={formData.materials}
                  onChange={(e) => setFormData({ ...formData, materials: e.target.value })}
                  placeholder="Cotton, Latex, etc."
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white"
                />
              </div>
            </div>

            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.inStock}
                  onChange={(e) => setFormData({ ...formData, inStock: e.target.checked })}
                  className="w-4 h-4 rounded bg-black border-gray-700"
                />
                <span className="text-sm text-gray-300">In Stock</span>
              </label>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.featured}
                  onChange={(e) => setFormData({ ...formData, featured: e.target.checked })}
                  className="w-4 h-4 rounded bg-black border-gray-700"
                />
                <span className="text-sm text-gray-300">⭐ Featured Product</span>
              </label>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={saving || uploading}
                className="px-6 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded font-medium disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="px-6 py-2 bg-white hover:bg-gray-200 text-black rounded font-medium disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? '📤 Uploading...' : saving ? 'Saving...' : (product ? 'Update Product' : 'Add Product')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
