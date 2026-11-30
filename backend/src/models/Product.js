import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
    },
    subtitle: {
      type: String,
      default: 'Daily & Party Wear',
      trim: true,
    },
    category: {
      type: String,
      default: 'General',
      trim: true,
      index: true,
    },
    image: {
      type: String,
      required: [true, 'Product image URL or path is required'],
    },
    images: {
      type: [String],
      default: [],
    },
    badge: {
      type: String,
      default: 'Popular',
      trim: true,
    },
    price: {
      type: Number,
      required: [true, 'Retail price (NPR) is required'],
      min: [0, 'Price cannot be negative'],
    },
    originalPrice: {
      type: Number,
      default: 0,
      min: [0, 'Original price cannot be negative'],
    },
    stock: {
      type: Number,
      required: true,
      default: 10,
      min: [0, 'Stock cannot be negative'],
    },
    rating: {
      type: Number,
      default: 5.0,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    description: {
      type: String,
      default: '',
    },
    features: {
      type: [String],
      default: [],
    },
    availableSizes: {
      type: [String],
      default: ['S', 'M', 'L', 'XL'],
    },
    colors: {
      type: [String],
      default: ['#D81B60', '#0B192C'],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        // Expose slug as `id` if needed while keeping Mongo `_id`
        ret.id = ret.slug || ret._id.toString();
        return ret;
      },
    },
  }
);

productSchema.index({ name: 'text', subtitle: 'text', description: 'text' });

export const Product = mongoose.model('Product', productSchema);
