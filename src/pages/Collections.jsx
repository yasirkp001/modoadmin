import { useState, useEffect } from 'react';
import apiClient, { getImageUrl } from '../api/client';

export default function Collections() {
  const [collections, setCollections] = useState([]);
  const [loadError, setLoadError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCollection, setEditingCollection] = useState(null);

  useEffect(() => {
    fetchCollections();
  }, []);

  const fetchCollections = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/api/collections');
      const data = response.data.collections || response.data || [];
      // Sort by order field
      const sorted = Array.isArray(data) ? data.sort((a, b) => (a.order || 0) - (b.order || 0)) : [];
      setCollections(sorted);
    } catch (error) {
      setLoadError(true);
      console.error('Error fetching collections:', error);
      setCollections([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (collectionId, title) => {
    if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
      try {
        await apiClient.delete(`/api/collections/${collectionId}`);
        fetchCollections();
      } catch (error) {
        console.error('Error deleting collection:', error);
        alert('Failed to delete collection');
      }
    }
  };

  const handleEdit = (collection) => {
    setEditingCollection(collection);
    setShowModal(true);
  };

  const handleAdd = () => {
    setEditingCollection(null);
    setShowModal(true);
  };

  if (loadError) return (
    <div className="min-h-screen bg-black text-white">
      <main className="p-8" role="alert">Couldn’t load collections. <button className="underline" onClick={() => window.location.reload()}>Try again</button></main>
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
          <div>
            <h1 className="text-3xl font-bold">Featured Collections</h1>
            <p className="text-sm text-gray-400 mt-1">Manage homepage collection tiles</p>
          </div>
          <button
            onClick={handleAdd}
            className="px-6 py-2 bg-white hover:bg-gray-200 text-black rounded font-medium"
          >
            Add Collection
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {collections.map((collection) => (
            <div key={collection.id} className="bg-[#1a1a1a] rounded-lg overflow-hidden border border-gray-800">
              <div className="relative h-48 bg-gray-800">
                <img
                  src={getImageUrl(collection.image)}
                  alt={collection.title}
                  className="w-full h-full object-cover"
                  onError={(e) => { e.target.style.display = 'none'; }}
                />
              </div>
              <div className="p-4">
                <h3 className="font-medium text-lg mb-1">{collection.title}</h3>
                <p className="text-sm text-gray-400 mb-2">{collection.subtitle}</p>
                <p className="text-xs text-gray-500 mb-3">
                  Category: <span className="capitalize">{collection.category}</span> • Order: {collection.order || 0}
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(collection)}
                    className="flex-1 px-3 py-2 bg-white hover:bg-gray-200 text-black text-sm rounded font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(collection.id, collection.title)}
                    className="flex-1 px-3 py-2 bg-gray-700 hover:bg-gray-600 text-white text-sm rounded font-medium"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {collections.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <p className="text-lg mb-2">No featured collections yet</p>
            <p className="text-sm">Add your first collection to display on the homepage</p>
          </div>
        )}

        {showModal && (
          <CollectionModal
            collection={editingCollection}
            nextOrder={collections.reduce((max, item) => Math.max(max, Number(item.order) || 0), 0) + 1}
            onClose={() => {
              setShowModal(false);
              setEditingCollection(null);
            }}
            onSave={() => {
              setShowModal(false);
              setEditingCollection(null);
              fetchCollections();
            }}
          />
        )}
      </div>
    </div>
  );
}

function CollectionModal({ collection, nextOrder, onClose, onSave }) {
  const [formData, setFormData] = useState({
    title: collection?.title || '',
    subtitle: collection?.subtitle || '',
    image: collection?.image || '',
    category: collection?.category || 'bed-frame',
    order: collection?.order ?? nextOrder,
  });
  const [saving, setSaving] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(getImageUrl(collection?.image) || '');
  const [uploading, setUploading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Image must be smaller than 5MB');
      return;
    }

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const uploadImage = async () => {
    if (!imageFile) return null;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', imageFile);
      const response = await apiClient.post('/api/upload', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      return response.data.imageUrl;
    } catch (err) {
      console.error('Upload error:', err);
      throw new Error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      let imageUrl = formData.image;
      if (imageFile) {
        imageUrl = await uploadImage();
      }

      const payload = { ...formData, image: imageUrl };

      if (collection) {
        await apiClient.put(`/api/collections/${collection.id}`, payload);
      } else {
        await apiClient.post('/api/collections', payload);
      }
      onSave();
    } catch (error) {
      console.error('Error saving collection:', error);
      alert('Failed to save collection');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
      <div className="bg-[#1a1a1a] rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">
              {collection ? 'Edit Collection' : 'Add New Collection'}
            </h2>
            <button onClick={onClose} className="text-gray-400 hover:text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Title *</label>
              <input
                type="text"
                required
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-2 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Subtitle *</label>
              <input
                type="text"
                required
                value={formData.subtitle}
                onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                className="w-full px-4 py-2 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white"
              />
            </div>

            {/* ── Image Upload ── */}
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-2">Collection Image</label>

              {/* Preview */}
              {imagePreview && (
                <div className="mb-3 rounded overflow-hidden border border-gray-700 h-40 bg-gray-900">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.style.display = 'none'; }}
                  />
                </div>
              )}

              {/* Upload button — camera on phone, file picker on desktop */}
              <label className="block cursor-pointer mb-2">
                <div className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded font-medium text-center transition-colors">
                  📸 {imageFile ? 'Change Image' : 'Upload from Phone / Computer'}
                </div>
                <input
                  type="file"
                  accept="image/*"
                  capture="environment"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>

              {imageFile && (
                <p className="text-xs text-green-400 mb-2">✓ {imageFile.name} selected</p>
              )}

              {/* Manual URL fallback */}
              <input
                type="text"
                value={imageFile ? '' : formData.image}
                onChange={(e) => {
                  setFormData({ ...formData, image: e.target.value });
                  setImagePreview(getImageUrl(e.target.value));
                  setImageFile(null);
                }}
                placeholder="Or paste image URL: /Untitled-Design-1-.png"
                className="w-full px-4 py-2 bg-black border border-gray-700 rounded text-white text-sm focus:outline-none focus:border-white"
              />
            </div>

            <div className={collection ? "grid grid-cols-2 gap-4" : undefined}>
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">Category *</label>
                <select
                  required
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-4 py-2 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white"
                >
                  <option value="bed-frame">Bed Frame</option>
                  <option value="mattress">Mattress</option>
                  <option value="bedding">Bedding</option>
                  <option value="furniture">Furniture</option>
                </select>
              </div>

              {collection && (
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">Order *</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.order}
                    onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                    className="w-full px-4 py-2 bg-black border border-gray-700 rounded text-white focus:outline-none focus:border-white"
                  />
                </div>
              )}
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
                {uploading ? '📤 Uploading...' : saving ? 'Saving...' : (collection ? 'Update' : 'Add Collection')}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
