import express from 'express';
import {
  getDashboardOverview,
  getSalesReport,
  exportOrdersCsv,
} from '../controllers/reportController.js';
import { protectAdmin } from '../middleware/authMiddleware.js';

const router = express.Router();

router.use(protectAdmin);
router.get('/overview', getDashboardOverview);
router.get('/sales', getSalesReport);
router.get('/export/csv', exportOrdersCsv);

export default router;
