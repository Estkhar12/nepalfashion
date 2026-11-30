import express from 'express';
import {
  createOrder,
  getOrders,
  getOrderById,
  getOrderInvoice,
  updateOrderStatus,
  deleteOrder,
} from '../controllers/orderController.js';
import { protectAdmin, protectCustomerOrAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router
  .route('/')
  .post(protectCustomerOrAdmin, createOrder)
  .get(protectAdmin, getOrders);
router.get('/:id/invoice', protectAdmin, getOrderInvoice);
router.patch('/:id/status', protectAdmin, updateOrderStatus);
router.route('/:id').get(protectAdmin, getOrderById).delete(protectAdmin, deleteOrder);

export default router;
