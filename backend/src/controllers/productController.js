import { Product } from '../models/Product.js';
import { asyncHandler } from '../middleware/asyncHandler.js';
import { buildIdOrFieldFilter } from '../utils/helpers.js';

/**
 * @desc    Get all products with optional search, category, and stock filters
 * @route   GET /api/products
 * @access  Public
 */
export const getProducts = asyncHandler(async (req, res) => {
  const { search, category, stock, includeInactive } = req.query;
  const filter = {};

  if (includeInactive !== 'true') {
    filter.isActive = true;
  }

  if (category && category !== 'ALL') {
    filter.$or = [
      { category: new RegExp(`^${category}$`, 'i') },
      { name: new RegExp(category, 'i') },
    ];
  }

  if (stock === 'low') {
    filter.stock = { $gt: 0, $lt: 10 };
  } else if (stock === 'out') {
    filter.stock = 0;
  } else if (stock === 'in') {
    filter.stock = { $gt: 0 };
  }

  if (search && search.trim()) {
    const regex = new RegExp(search.trim(), 'i');
    filter.$and = [
      ...(filter.$and || []),
      { $or: [{ name: regex }, { subtitle: regex }, { category: regex }, { badge: regex }] },
    ];
  }

  const products = await Product.find(filter).sort({ createdAt: -1 });

  res.json({
    success: true,
    count: products.length,
    products,
  });
});

/**
 * @desc    Get single product by ID or slug
 * @route   GET /api/products/:id
 * @access  Public
 */
export const getProductById = asyncHandler(async (req, res) => {
  const product = await Product.findOne(buildIdOrFieldFilter(req.params.id, 'slug'));

  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  res.json({
    success: true,
    product,
  });
});

/**
 * @desc    Create a new garment/product
 * @route   POST /api/products
 * @access  Private (Admin)
 */
export const createProduct = asyncHandler(async (req, res) => {
  const {
    name,
    subtitle,
    category,
    image,
    images,
    badge,
    price,
    originalPrice,
    stock,
    description,
    features,
    availableSizes,
    colors,
  } = req.body;

  const cleanedImages = Array.isArray(images)
    ? images.filter((img) => typeof img === 'string' && img.trim())
    : [];
  const primaryImage = image || cleanedImages[0];

  if (!name || price === undefined || !primaryImage) {
    res.status(400);
    throw new Error('Product name, price, and at least one image are required.');
  }

  const finalImages = cleanedImages.length > 0
    ? (cleanedImages.includes(primaryImage) ? cleanedImages : [primaryImage, ...cleanedImages])
    : [primaryImage];

  const baseSlug = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  const slug = `${baseSlug}-${Date.now().toString().slice(-4)}`;

  const product = await Product.create({
    slug,
    name: name.trim(),
    subtitle: subtitle || 'Daily & Party Wear',
    category: category || name.trim(),
    image: primaryImage,
    images: finalImages,
    badge: badge || 'Popular',
    price: Number(price),
    originalPrice: Number(originalPrice) || Number(price),
    stock: stock !== undefined ? Number(stock) : 10,
    description: description || '',
    features: Array.isArray(features)
      ? features
      : typeof features === 'string'
      ? features.split('\n').map((s) => s.trim()).filter(Boolean)
      : [],
    availableSizes: Array.isArray(availableSizes) && availableSizes.length > 0
      ? availableSizes
      : ['S', 'M', 'L', 'XL'],
    colors: Array.isArray(colors) && colors.length > 0 ? colors : ['#D81B60', '#0B192C'],
  });

  res.status(201).json({
    success: true,
    message: `Product "${product.name}" created successfully.`,
    product,
  });
});

/**
 * @desc    Update an existing product
 * @route   PUT /api/products/:id
 * @access  Private (Admin)
 */
export const updateProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne(buildIdOrFieldFilter(req.params.id, 'slug'));

  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  const updatableFields = [
    'name',
    'subtitle',
    'category',
    'image',
    'images',
    'badge',
    'price',
    'originalPrice',
    'stock',
    'rating',
    'reviewsCount',
    'description',
    'availableSizes',
    'colors',
    'isActive',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      product[field] = req.body[field];
    }
  });

  if (Array.isArray(product.images) && product.images.length > 0 && !product.image) {
    product.image = product.images[0];
  } else if (product.image && (!Array.isArray(product.images) || product.images.length === 0)) {
    product.images = [product.image];
  }

  if (req.body.features !== undefined) {
    product.features = Array.isArray(req.body.features)
      ? req.body.features
      : String(req.body.features)
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean);
  }

  const updated = await product.save();

  res.json({
    success: true,
    message: `Product "${updated.name}" updated successfully.`,
    product: updated,
  });
});

/**
 * @desc    Delete a product
 * @route   DELETE /api/products/:id
 * @access  Private (Admin)
 */
export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findOne(buildIdOrFieldFilter(req.params.id, 'slug'));

  if (!product) {
    res.status(404);
    throw new Error('Product not found.');
  }

  await product.deleteOne();

  res.json({
    success: true,
    message: `Product "${product.name}" deleted successfully.`,
  });
});
