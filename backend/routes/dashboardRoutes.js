import express from 'express';
import {
  getAdminStats,
  getDoctorStats,
  getPatientStats,
} from '../controllers/dashboardController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/stats', authorize('admin'), getAdminStats);
router.get('/admin/stats', authorize('admin'), getAdminStats);
router.get('/doctor/stats', authorize('doctor'), getDoctorStats);
router.get('/doctor-stats', authorize('doctor'), getDoctorStats);
router.get('/patient/stats', authorize('patient'), getPatientStats);
router.get('/patient-stats', authorize('patient'), getPatientStats);

export default router;
