import { StoreSettings } from '../models/StoreSettings.js';
import { asyncHandler } from '../middleware/asyncHandler.js';

/**
 * @desc    Get store configuration & announcement banner (creates default if missing)
 * @route   GET /api/settings
 * @access  Public
 */
export const getSettings = asyncHandler(async (req, res) => {
  let settings = await StoreSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = await StoreSettings.create({ key: 'default' });
  }

  res.json({
    success: true,
    settings,
  });
});

/**
 * @desc    Update store profile, PAN, delivery fee, VAT, or promotional banner
 * @route   PUT /api/settings
 * @access  Private (Admin)
 */
export const updateSettings = asyncHandler(async (req, res) => {
  let settings = await StoreSettings.findOne({ key: 'default' });
  if (!settings) {
    settings = new StoreSettings({ key: 'default' });
  }

  const updatableFields = [
    'storeName',
    'tagline',
    'panNumber',
    'phone',
    'whatsapp',
    'email',
    'address',
    'standardDeliveryFee',
    'freeDeliveryThreshold',
    'currencySymbol',
    'vatRate',
    'isVatEnabled',
    'announcementText',
  ];

  updatableFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      settings[field] = req.body[field];
    }
  });

  await settings.save();

  res.json({
    success: true,
    message: 'Store settings updated successfully.',
    settings,
  });
});
