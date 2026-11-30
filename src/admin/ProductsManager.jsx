import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Edit, 
  Trash2, 
  Eye, 
  Check, 
  X, 
  Filter, 
  Image as ImageIcon,
  Tag,
  Sparkles,
  Upload
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import sareesImg from '../assets/collection-sarees.jpg';
import kurtisImg from '../assets/collection-kurtis.jpg';
import westernImg from '../assets/collection-western.jpg';
import accessoriesImg from '../assets/collection-accessories.jpg';
import ethnicImg from '../assets/collection-ethnic.jpg';
import newArrivalsImg from '../assets/collection-newarrivals.jpg';

export const ProductsManager = () => {
  const { products, addProduct, updateProduct, deleteProduct, showToast } = useStore();

  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [stockFilter, setStockFilter] = useState('ALL');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState(null);
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [hasCustomizedImages, setHasCustomizedImages] = useState(false);
  const [isProcessingImage, setIsProcessingImage] = useState(false);
  const [customColorHex, setCustomColorHex] = useState('#D81B60');

  const presetColors = [
    { name: 'Hot Pink', hex: '#D81B60' },
    { name: 'Crimson', hex: '#C2185B' },
    { name: 'Maroon', hex: '#880E4F' },
    { name: 'Midnight Navy', hex: '#0B192C' },
    { name: 'Golden Zari', hex: '#D4AF37' },
    { name: 'Emerald', hex: '#064E3B' },
    { name: 'Pastel Blush', hex: '#F8BBD0' },
    { name: 'Peach Coral', hex: '#FFAB91' },
    { name: 'Royal Purple', hex: '#6A1B9A' },
    { name: 'Mustard Gold', hex: '#F59E0B' },
    { name: 'Ivory White', hex: '#FFFFFF' },
    { name: 'Classic Black', hex: '#111827' },
  ];

  // Form State
  const initialFormState = {
    name: '',
    subtitle: 'Daily & Party Wear',
    price: 3500,
    originalPrice: 4500,
    stock: 15,
    badge: 'Popular',
    image: kurtisImg,
    images: [kurtisImg],
    description: 'Premium quality designer fabric handcrafted with traditional Nepalese touch and elegant embroidery.',
    features: 'Pure Silk Blend\nGolden Zari Border\nBreathable & Comfortable\nIncludes Matching Dupatta',
    availableSizes: ['S', 'M', 'L', 'XL'],
    colors: ['#D81B60', '#0B192C', '#D4AF37'],
  };

  const [formData, setFormData] = useState(initialFormState);

  const presetImages = [
    { name: 'Saree', url: sareesImg },
    { name: 'Kurti', url: kurtisImg },
    { name: 'Western', url: westernImg },
    { name: 'Accessories', url: accessoriesImg },
    { name: 'Ethnic Set', url: ethnicImg },
    { name: 'New Arrival', url: newArrivalsImg },
  ];

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setUploadedFileName('');
    setHasCustomizedImages(false);
    setFormData(initialFormState);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (prod) => {
    setEditingProduct(prod);
    setUploadedFileName('');
    setHasCustomizedImages(true);
    const gallery = Array.isArray(prod.images) && prod.images.length > 0 ? prod.images : [prod.image];
    setFormData({
      ...prod,
      image: prod.image || gallery[0],
      images: gallery,
      features: Array.isArray(prod.features) ? prod.features.join('\n') : prod.features || '',
      availableSizes: prod.availableSizes || ['M', 'L'],
    });
    setIsModalOpen(true);
  };

  /**
   * Reads and optimizes a single local image file into a Data URL.
   */
  const readAndOptimizeImage = (file) =>
    new Promise((resolve, reject) => {
      if (!file.type.startsWith('image/')) {
        reject(new Error(`"${file.name}" is not a valid image file.`));
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const rawDataUrl = event.target?.result;
        if (typeof rawDataUrl !== 'string') {
          reject(new Error(`Failed to read "${file.name}".`));
          return;
        }

        if (file.size <= 300 * 1024) {
          resolve(rawDataUrl);
          return;
        }

        const img = new Image();
        img.onload = () => {
          const maxDim = 1200;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            const ratio = Math.min(maxDim / width, maxDim / height);
            width = Math.round(width * ratio);
            height = Math.round(height * ratio);
          }

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.85));
        };
        img.onerror = () => reject(new Error(`Could not decode "${file.name}".`));
        img.src = rawDataUrl;
      };
      reader.onerror = () => reject(new Error(`Failed to read "${file.name}".`));
      reader.readAsDataURL(file);
    });

  /**
   * Handles single or multiple local image files selected or dropped by admin.
   */
  const handleMultipleImagesSelect = async (fileList) => {
    const files = Array.from(fileList || []);
    if (files.length === 0) return;

    setIsProcessingImage(true);
    try {
      const results = await Promise.allSettled(files.map(readAndOptimizeImage));
      const validUrls = results
        .filter((r) => r.status === 'fulfilled')
        .map((r) => r.value);
      const rejectedCount = results.length - validUrls.length;

      if (validUrls.length === 0) {
        showToast('Please select valid image files (JPG, PNG, WEBP).');
        return;
      }

      setFormData((prev) => {
        const currentGallery = Array.isArray(prev.images) ? prev.images : [prev.image].filter(Boolean);
        // Replace untouched default placeholder when uploading photos for a new product
        const baseGallery =
          !editingProduct && !hasCustomizedImages && currentGallery.length <= 1
            ? []
            : currentGallery;
        const merged = [...baseGallery];
        validUrls.forEach((url) => {
          if (!merged.includes(url)) merged.push(url);
        });
        return {
          ...prev,
          image: baseGallery.length === 0 ? validUrls[0] : prev.image || merged[0],
          images: merged,
        };
      });

      setHasCustomizedImages(true);
      setUploadedFileName(
        files.length === 1 ? files[0].name : `${validUrls.length} local images added`
      );
      showToast(
        rejectedCount > 0
          ? `Added ${validUrls.length} image(s); skipped ${rejectedCount} invalid file(s).`
          : `Added ${validUrls.length} image${validUrls.length > 1 ? 's' : ''} to garment gallery!`
      );
    } finally {
      setIsProcessingImage(false);
    }
  };

  const handleSelectPresetImage = (presetUrl) => {
    setHasCustomizedImages(true);
    setUploadedFileName('');
    setFormData((prev) => {
      const currentGallery = Array.isArray(prev.images) ? prev.images : [];
      const merged = currentGallery.includes(presetUrl)
        ? currentGallery
        : [presetUrl, ...currentGallery];
      return {
        ...prev,
        image: presetUrl,
        images: merged.length > 0 ? merged : [presetUrl],
      };
    });
  };

  const handleRemoveGalleryImage = (targetUrl) => {
    setFormData((prev) => {
      const remaining = (prev.images || []).filter((img) => img !== targetUrl);
      if (remaining.length === 0) {
        return { ...prev, image: kurtisImg, images: [kurtisImg] };
      }
      return {
        ...prev,
        image: prev.image === targetUrl ? remaining[0] : prev.image,
        images: remaining,
      };
    });
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!formData.name.trim()) {
      showToast('Please enter a product name');
      return;
    }

    const cleanedData = {
      ...formData,
      price: Number(formData.price),
      originalPrice: Number(formData.originalPrice),
      stock: Number(formData.stock),
      features: typeof formData.features === 'string'
        ? formData.features.split('\n').filter((f) => f.trim().length > 0)
        : formData.features,
    };

    try {
      if (editingProduct) {
        await updateProduct({ ...editingProduct, ...cleanedData });
      } else {
        await addProduct(cleanedData);
      }
      setIsModalOpen(false);
    } catch (err) {
      // toast handled by StoreContext
    }
  };

  const toggleSize = (sz) => {
    const current = formData.availableSizes || [];
    if (current.includes(sz)) {
      setFormData({ ...formData, availableSizes: current.filter((s) => s !== sz) });
    } else {
      setFormData({ ...formData, availableSizes: [...current, sz] });
    }
  };

  const toggleColor = (hex) => {
    const normalized = hex.toUpperCase();
    const current = (formData.colors || []).map((c) => c.toUpperCase());
    if (current.includes(normalized)) {
      if (current.length <= 1) {
        showToast('Keep at least one garment color selected.');
        return;
      }
      setFormData({
        ...formData,
        colors: (formData.colors || []).filter((c) => c.toUpperCase() !== normalized),
      });
    } else {
      setFormData({
        ...formData,
        colors: [...(formData.colors || []), normalized],
      });
    }
  };

  const handleAddCustomColor = () => {
    const normalized = customColorHex.toUpperCase();
    const current = (formData.colors || []).map((c) => c.toUpperCase());
    if (!current.includes(normalized)) {
      setFormData({
        ...formData,
        colors: [...(formData.colors || []), normalized],
      });
      showToast(`Added custom color ${normalized}`);
    }
  };

  // Filtered Products
  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.subtitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      categoryFilter === 'ALL' ||
      p.name.toUpperCase().includes(categoryFilter.toUpperCase()) ||
      p.subtitle.toUpperCase().includes(categoryFilter.toUpperCase());
    const matchesStock =
      stockFilter === 'ALL' ||
      (stockFilter === 'IN_STOCK' && (p.stock || 0) >= 10) ||
      (stockFilter === 'LOW_STOCK' && (p.stock || 0) > 0 && (p.stock || 0) < 10) ||
      (stockFilter === 'OUT_OF_STOCK' && (p.stock || 0) === 0);

    return matchesSearch && matchesCategory && matchesStock;
  });

  const categories = ['ALL', 'SAREES', 'KURTIS', 'WESTERN WEAR', 'ACCESSORIES', 'ETHNIC SETS', 'NEW ARRIVALS'];

  return (
    <div className="space-y-6 animate-fadeIn">
      
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 sm:p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-bold text-[#0B192C]">
            Fashion Products & Inventory
          </h2>
          <p className="text-xs sm:text-sm text-slate-500 mt-0.5">
            Manage your ladies' wear catalog, update prices, adjust inventory stock, and launch new collections.
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="flex items-center gap-2 bg-[#D81B60] hover:bg-[#C2185B] text-white px-5 py-2.5 rounded-xl font-bold text-xs sm:text-sm shadow-md transition-all self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Garment</span>
        </button>
      </div>

      {/* Filter & Search Toolbar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center">
        
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search sarees, kurtis, accessories..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-brand-pink"
          />
          {searchTerm && (
            <button onClick={() => setSearchTerm('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400">
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2.5 w-full md:w-auto items-center">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
          >
            {categories.map((c) => (
              <option key={c} value={c}>{c === 'ALL' ? 'All Categories' : c}</option>
            ))}
          </select>

          <select
            value={stockFilter}
            onChange={(e) => setStockFilter(e.target.value)}
            className="text-xs font-semibold px-3 py-2 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-brand-pink"
          >
            <option value="ALL">All Stock Levels</option>
            <option value="IN_STOCK">In Stock (10+)</option>
            <option value="LOW_STOCK">Low Stock (&lt;10)</option>
            <option value="OUT_OF_STOCK">Out of Stock</option>
          </select>

          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-2 rounded-xl">
            {filteredProducts.length} Items
          </span>
        </div>

      </div>

      {/* Products Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-600 border-b border-slate-100 uppercase tracking-wider font-semibold">
              <tr>
                <th className="p-3.5 sm:px-6">Product</th>
                <th className="p-3.5">Category</th>
                <th className="p-3.5">Retail Price</th>
                <th className="p-3.5">Original Price</th>
                <th className="p-3.5">Stock Level</th>
                <th className="p-3.5">Badge</th>
                <th className="p-3.5 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredProducts.length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-slate-400">
                    No fashion garments found matching your filters.
                  </td>
                </tr>
              ) : (
                filteredProducts.map((product) => (
                  <tr key={product.id} className="hover:bg-slate-50/80 transition-colors">
                    
                    {/* Image & Title */}
                    <td className="p-3.5 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="relative flex-shrink-0">
                          <img
                            src={product.image}
                            alt={product.name}
                            className="w-12 h-14 object-cover rounded-xl border border-slate-200"
                          />
                          {product.images?.length > 1 && (
                            <span className="absolute -bottom-1 -right-1 bg-[#0B192C] text-white text-[9px] font-bold px-1.5 py-0.2 rounded-full border border-white">
                              +{product.images.length - 1}
                            </span>
                          )}
                        </div>
                        <div>
                          <h4 className="font-serif font-bold text-sm text-[#0B192C] uppercase">
                            {product.name}
                          </h4>
                          <span className="text-slate-500 text-[11px] block">{product.subtitle}</span>
                          <span className="text-[10px] text-slate-400 block">
                            Sizes: {product.availableSizes?.join(', ') || 'Free Size'}
                          </span>
                          {product.colors?.length > 0 && (
                            <div className="flex items-center gap-1 mt-1">
                              {product.colors.slice(0, 6).map((hex, idx) => (
                                <span
                                  key={`${hex}-${idx}`}
                                  title={hex}
                                  style={{ backgroundColor: hex }}
                                  className="w-3 h-3 rounded-full border border-slate-300 inline-block"
                                />
                              ))}
                              {product.colors.length > 6 && (
                                <span className="text-[9px] text-slate-400 font-semibold">
                                  +{product.colors.length - 6}
                                </span>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="p-3.5">
                      <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded text-[11px]">
                        {product.name}
                      </span>
                    </td>

                    {/* Price */}
                    <td className="p-3.5 font-bold font-mono text-[#D81B60] text-sm">
                      Rs. {product.price.toLocaleString()}
                    </td>

                    {/* Original Price */}
                    <td className="p-3.5 font-mono text-slate-400 line-through">
                      Rs. {product.originalPrice?.toLocaleString() || product.price.toLocaleString()}
                    </td>

                    {/* Stock */}
                    <td className="p-3.5">
                      <span
                        className={`inline-flex items-center gap-1 font-mono font-bold px-2.5 py-1 rounded-full text-xs ${
                          (product.stock || 0) < 5
                            ? 'bg-red-50 text-red-700 border border-red-200'
                            : (product.stock || 0) < 10
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {product.stock || 0} units
                      </span>
                    </td>

                    {/* Badge */}
                    <td className="p-3.5">
                      {product.badge ? (
                        <span className="bg-pink-100 text-[#D81B60] font-bold text-[10px] px-2 py-0.5 rounded-full uppercase">
                          {product.badge}
                        </span>
                      ) : (
                        <span className="text-slate-300 text-[10px]">—</span>
                      )}
                    </td>

                    {/* Actions */}
                    <td className="p-3.5 sm:px-6 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(product)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-brand-pink hover:bg-pink-50 transition-colors"
                          title="Edit Product"
                        >
                          <Edit className="w-4 h-4" />
                        </button>

                        <button
                          onClick={() => setDeleteConfirmId(product.id)}
                          className="p-1.5 rounded-lg text-slate-600 hover:text-red-600 hover:bg-red-50 transition-colors"
                          title="Delete Product"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ADD / EDIT PRODUCT MODAL */}
      {isModalOpen && (
        <div
          onClick={() => setIsModalOpen(false)}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-2xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl border border-slate-200 animate-scaleUp"
          >
            
            <div className="shrink-0 flex items-center justify-between px-6 sm:px-8 pt-5 pb-4 border-b border-slate-100 bg-white">
              <h3 className="font-serif font-bold text-lg sm:text-xl text-[#0B192C]">
                {editingProduct ? 'Edit Fashion Garment' : 'Add New Fashion Collection Item'}
              </h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-full text-slate-400 hover:text-slate-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveProduct} className="flex flex-col flex-1 min-h-0">
              <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-4 space-y-4">
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Garment Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. SAREES, KURTIS, BANARASI LEHENGA"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-brand-pink uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Subtitle / Style Type
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Traditional & Designer, Daily & Party Wear"
                    value={formData.subtitle}
                    onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-brand-pink"
                  />
                </div>
              </div>

              {/* Price & Stock Grid */}
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Sale Price (Rs.) *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono font-bold text-[#D81B60] focus:outline-none focus:ring-2 focus:ring-brand-pink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Original Price (Rs.)
                  </label>
                  <input
                    type="number"
                    value={formData.originalPrice}
                    onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand-pink"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Stock Units *
                  </label>
                  <input
                    type="number"
                    required
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs font-mono focus:outline-none focus:ring-2 focus:ring-brand-pink"
                  />
                </div>
              </div>

              {/* Multi-Image Picker (Presets + Multiple Local Files Upload) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Choose Garment Images ({formData.images?.length || 1} selected)
                  </label>
                  <label className="inline-flex items-center gap-1.5 cursor-pointer text-[11px] font-bold text-[#D81B60] hover:text-[#C2185B] bg-pink-50 hover:bg-pink-100 px-2.5 py-1 rounded-lg border border-pink-200 transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isProcessingImage ? 'Uploading...' : 'Upload Local Files'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files?.length) handleMultipleImagesSelect(e.target.files);
                        e.target.value = '';
                      }}
                    />
                  </label>
                </div>

                {/* Preset Thumbnails */}
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                  {presetImages.map((img) => {
                    const inGallery = formData.images?.includes(img.url);
                    const isCover = formData.image === img.url;
                    return (
                      <div
                        key={img.name}
                        onClick={() => handleSelectPresetImage(img.url)}
                        className={`relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer border-2 transition-all ${
                          isCover
                            ? 'border-[#D81B60] ring-2 ring-pink-300'
                            : inGallery
                            ? 'border-pink-300'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <img src={img.url} alt={img.name} className="w-full h-full object-cover" />
                        <span className="absolute bottom-0 inset-x-0 bg-black/60 text-white text-[9px] text-center py-0.5 font-bold truncate">
                          {img.name}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Selected Gallery Strip + Drag-and-Drop Multi-Upload */}
                <div
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    if (e.dataTransfer.files?.length) {
                      handleMultipleImagesSelect(e.dataTransfer.files);
                    }
                  }}
                  className="mt-3 p-3 rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 space-y-2.5"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-bold text-slate-600">
                      Garment Gallery {uploadedFileName ? `• ${uploadedFileName}` : '(Click any photo to set as Cover)'}
                    </span>
                    <span className="text-[10px] text-slate-400 hidden sm:inline">
                      Drag & drop multiple JPG/PNG/WEBP files
                    </span>
                  </div>

                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {(formData.images || [formData.image]).map((imgUrl, idx) => {
                      const isCover = formData.image === imgUrl;
                      return (
                        <div
                          key={`${idx}-${imgUrl.slice(0, 24)}`}
                          onClick={() => setFormData((prev) => ({ ...prev, image: imgUrl }))}
                          className={`relative aspect-[3/4] rounded-xl overflow-hidden cursor-pointer border-2 group transition-all bg-white ${
                            isCover
                              ? 'border-[#D81B60] ring-2 ring-pink-200'
                              : 'border-slate-200 hover:border-pink-300'
                          }`}
                        >
                          <img
                            src={imgUrl}
                            alt={`Garment view ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          {isCover && (
                            <span className="absolute top-1 left-1 bg-[#D81B60] text-white text-[8px] font-bold px-1.5 py-0.5 rounded uppercase shadow">
                              Cover
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemoveGalleryImage(imgUrl);
                            }}
                            className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/65 hover:bg-red-600 text-white flex items-center justify-center opacity-90 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity"
                            title="Remove image"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      );
                    })}

                    {/* Add More Local Photos Tile */}
                    <label className="aspect-[3/4] rounded-xl border-2 border-dashed border-pink-300 hover:border-[#D81B60] bg-white hover:bg-pink-50/40 flex flex-col items-center justify-center gap-1 cursor-pointer text-[#D81B60] transition-colors p-1 text-center">
                      <Upload className="w-4 h-4" />
                      <span className="text-[9px] font-bold leading-tight">
                        {isProcessingImage ? 'Loading...' : '+ Add Photos'}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files?.length) handleMultipleImagesSelect(e.target.files);
                          e.target.value = '';
                        }}
                      />
                    </label>
                  </div>
                </div>
              </div>

              {/* Sizes & Badge */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1.5">
                    Available Sizes
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {['XS', 'S', 'M', 'L', 'XL', 'XXL', 'Free Size'].map((sz) => (
                      <button
                        type="button"
                        key={sz}
                        onClick={() => toggleSize(sz)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all ${
                          formData.availableSizes?.includes(sz)
                            ? 'bg-[#D81B60] text-white border-[#D81B60]'
                            : 'bg-slate-50 text-slate-600 border-slate-200'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                    Promotional Badge
                  </label>
                  <select
                    value={formData.badge}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-brand-pink"
                  >
                    <option value="">None</option>
                    <option value="Popular">Popular</option>
                    <option value="Bestseller">Bestseller</option>
                    <option value="Trending">Trending</option>
                    <option value="Luxury">Luxury</option>
                    <option value="Exclusive">Exclusive</option>
                    <option value="New Season">New Season</option>
                  </select>
                </div>
              </div>

              {/* Colors Selector (Presets + Custom Color Picker) */}
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider">
                    Choose Garment Colors ({formData.colors?.length || 0} selected)
                  </label>

                  <div className="flex items-center gap-1.5">
                    <input
                      type="color"
                      value={customColorHex}
                      onChange={(e) => setCustomColorHex(e.target.value)}
                      className="w-7 h-7 rounded-lg border border-slate-300 cursor-pointer p-0.5 bg-white"
                      title="Pick custom color"
                    />
                    <button
                      type="button"
                      onClick={handleAddCustomColor}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-pink-50 text-slate-700 hover:text-[#D81B60] border border-slate-200 hover:border-pink-200 text-[11px] font-bold transition-colors"
                    >
                      + Add Color
                    </button>
                  </div>
                </div>

                {/* Preset Fashion Color Swatches */}
                <div className="flex flex-wrap gap-2">
                  {presetColors.map((clr) => {
                    const isSelected = (formData.colors || []).some(
                      (c) => c.toUpperCase() === clr.hex.toUpperCase()
                    );
                    const isLight = ['#FFFFFF', '#F8BBD0', '#FFAB91', '#F59E0B', '#D4AF37'].includes(
                      clr.hex.toUpperCase()
                    );
                    return (
                      <button
                        type="button"
                        key={clr.hex}
                        onClick={() => toggleColor(clr.hex)}
                        title={`${clr.name} (${clr.hex})`}
                        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border transition-all ${
                          isSelected
                            ? 'border-[#D81B60] bg-pink-50 text-[#0B192C] ring-1 ring-pink-300'
                            : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
                        }`}
                      >
                        <span
                          style={{ backgroundColor: clr.hex }}
                          className="w-3.5 h-3.5 rounded-full border border-slate-300 flex items-center justify-center flex-shrink-0"
                        >
                          {isSelected && (
                            <Check
                              className={`w-2.5 h-2.5 ${
                                isLight ? 'text-slate-900' : 'text-white'
                              }`}
                            />
                          )}
                        </span>
                        <span>{clr.name}</span>
                      </button>
                    );
                  })}

                  {/* Render any custom colors not in presetColors */}
                  {(formData.colors || [])
                    .filter(
                      (hex) =>
                        !presetColors.some((p) => p.hex.toUpperCase() === hex.toUpperCase())
                    )
                    .map((customHex) => (
                      <button
                        type="button"
                        key={customHex}
                        onClick={() => toggleColor(customHex)}
                        className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono font-semibold border border-[#D81B60] bg-pink-50 text-[#0B192C]"
                        title="Click to remove custom color"
                      >
                        <span
                          style={{ backgroundColor: customHex }}
                          className="w-3.5 h-3.5 rounded-full border border-slate-300 inline-block"
                        />
                        <span>{customHex}</span>
                        <X className="w-3 h-3 text-slate-500 hover:text-red-600" />
                      </button>
                    ))}
                </div>
              </div>

              {/* Description */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Product Description
                </label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs focus:outline-none focus:ring-2 focus:ring-brand-pink"
                ></textarea>
              </div>

              </div>

              {/* Buttons */}
              <div className="shrink-0 px-6 sm:px-8 py-4 border-t border-slate-100 bg-white flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-xl text-xs font-bold bg-[#D81B60] hover:bg-[#C2185B] text-white shadow-md"
                >
                  {editingProduct ? 'Update Garment' : 'Add to Catalog'}
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {deleteConfirmId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-xl">
            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-slate-900 text-base">Delete this product?</h4>
              <p className="text-xs text-slate-500 mt-1">
                This item will be removed from both the admin catalog and public storefront.
              </p>
            </div>
            <div className="flex gap-2 justify-center pt-2">
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  deleteProduct(deleteConfirmId);
                  setDeleteConfirmId(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-bold bg-red-600 text-white"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
