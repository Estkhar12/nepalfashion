import express from 'express';
import {
  getCustomers,
  getCustomerById,
  updateCustomer,
} from '../controllers/customerController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectAdmin);
router.get('/', getCustomers);
router.route('/:id').get(getCustomerById).put(updateCustomer);

export default router;
