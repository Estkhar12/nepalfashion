import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const customerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Customer phone is required'],
      unique: true,
      trim: true,
    },
    email: {
      type: String,
      default: '',
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      minlength: [6, 'Password must be at least 6 characters'],
      select: false,
    },
    city: {
      type: String,
      default: 'Kathmandu',
      trim: true,
    },
    address: {
      type: String,
      default: '',
      trim: true,
    },
    wishlist: {
      type: [String],
      default: [],
    },
    totalOrders: {
      type: Number,
      default: 0,
      min: 0,
    },
    totalSpent: {
      type: Number,
      default: 0,
      min: 0,
    },
    tier: {
      type: String,
      enum: ['Bronze', 'Silver', 'VIP Gold'],
      default: 'Bronze',
    },
    lastOrderDate: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Hash password if set/modified & recompute loyalty tier before saving
customerSchema.pre('save', async function (next) {
  if (this.isModified('password') && this.password) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }

  if (this.totalSpent >= 25000) {
    this.tier = 'VIP Gold';
  } else if (this.totalSpent >= 10000) {
    this.tier = 'Silver';
  } else {
    this.tier = 'Bronze';
  }
  next();
});

/**
 * Verifies a plaintext password against the stored customer password hash.
 */
customerSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return bcrypt.compare(enteredPassword, this.password);
};

export const Customer = mongoose.model('Customer', customerSchema);
