import express from 'express';
import {
  getAllDoctors,
  getDoctorById,
  createDoctor,
  updateDoctor,
  deleteDoctor,
  getDoctorStats,
  getMyPatients,
} from '../controllers/doctorController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import {
  getDoctorsValidator,
  createDoctorValidator,
  updateDoctorValidator,
} from '../validators/doctorValidator.js';
import validate from '../middleware/validationMiddleware.js';

const router = express.Router();

// Protected routes (mount /my-patients before /:id)
router.get('/my-patients', protect, authorize('doctor'), getMyPatients);
router.get('/me/stats', protect, authorize('doctor'), getDoctorStats);

// Public routes
router.get('/', getDoctorsValidator, validate, getAllDoctors);
router.get('/:id', getDoctorById);

// Protected routes
router.use(protect);
router.post('/', authorize('admin'), createDoctorValidator, validate, createDoctor);
router.put('/:id', authorize('admin', 'doctor'), updateDoctorValidator, validate, updateDoctor);
router.delete('/:id', authorize('admin'), deleteDoctor);

export default router;
