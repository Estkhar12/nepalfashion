import mongoose from 'mongoose';

const storeSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'default',
      unique: true,
    },
    storeName: {
      type: String,
      default: 'Nepal Fashion KTM',
    },
    tagline: {
      type: String,
      default: 'STYLE THAT SPEAKS YOU ♡',
    },
    panNumber: {
      type: String,
      default: '618920145',
    },
    phone: {
      type: String,
      default: '+977 9808997824',
    },
    whatsapp: {
      type: String,
      default: '+977 9808997824',
    },
    email: {
      type: String,
      default: 'info@nepalfashionktm.com',
    },
    address: {
      type: String,
      default: 'New Road & Lazimpat, Kathmandu, Nepal',
    },
    standardDeliveryFee: {
      type: Number,
      default: 150,
      min: 0,
    },
    freeDeliveryThreshold: {
      type: Number,
      default: 5000,
      min: 0,
    },
    currencySymbol: {
      type: String,
      default: 'Rs.',
    },
    vatRate: {
      type: Number,
      default: 13,
      min: 0,
      max: 100,
    },
    isVatEnabled: {
      type: Boolean,
      default: false,
    },
    announcementText: {
      type: String,
      default:
        "Fashion That Speaks You ♡ - Get the newest ladies' fashion collection with exclusive seasonal discounts.",
    },
  },
  { timestamps: true }
);

export const StoreSettings = mongoose.model('StoreSettings', storeSettingsSchema);
