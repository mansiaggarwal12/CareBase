import express from 'express';
import {
  createAppointment,
  getAllAppointments,
  getAppointmentById,
  updateAppointment,
  updateStatus,
  deleteAppointment,
} from '../controllers/appointmentController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import {
  createAppointmentValidator,
  updateStatusValidator,
  getAppointmentsValidator,
} from '../validators/appointmentValidator.js';
import validate from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getAppointmentsValidator, validate, getAllAppointments);
router.get('/my', getAppointmentsValidator, validate, getAllAppointments);
router.post('/', authorize('patient'), createAppointmentValidator, validate, createAppointment);
router.get('/:id', getAppointmentById);
router.put('/:id', authorize('patient'), updateAppointment);
router.patch('/:id/status', updateStatusValidator, validate, updateStatus);
router.delete('/:id', authorize('admin'), deleteAppointment);

export default router;
