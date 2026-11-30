import express from 'express';
import {
  getDiscounts,
  validateCoupon,
  createDiscount,
  toggleDiscount,
  deleteDiscount,
} from '../controllers/discountController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/validate', validateCoupon);
router.route('/').get(protectAdmin, getDiscounts).post(protectAdmin, createDiscount);
router.patch('/:id/toggle', protectAdmin, toggleDiscount);
router.delete('/:id', protectAdmin, deleteDiscount);

export default router;
