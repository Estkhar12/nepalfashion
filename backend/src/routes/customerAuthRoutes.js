import express from 'express';
import {
  registerCustomer,
  loginCustomer,
  getCustomerProfile,
  updateCustomerProfile,
  getMyOrders,
  getMyOrderDetails,
  cancelMyOrder,
} from '../controllers/customerAuthController.js';
import { protectCustomer } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/register', registerCustomer);
router.post('/login', loginCustomer);

router.use(protectCustomer);
router.get('/me', getCustomerProfile);
router.put('/profile', updateCustomerProfile);
router.get('/orders', getMyOrders);
router.get('/orders/:id', getMyOrderDetails);
router.patch('/orders/:id/cancel', cancelMyOrder);

export default router;
