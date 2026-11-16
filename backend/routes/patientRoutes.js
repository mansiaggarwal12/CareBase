import express from 'express';
import {
  getMyProfile,
  updateMyProfile,
  getAllPatients,
  getPatientById,
  updatePatient,
  getPatientHistory,
} from '../controllers/patientController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import {
  getPatientsValidator,
  updatePatientValidator,
} from '../validators/patientValidator.js';
import validate from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/me', authorize('patient'), getMyProfile);
router.put('/me', authorize('patient'), updatePatientValidator, validate, updateMyProfile);
router.get('/', authorize('admin'), getPatientsValidator, validate, getAllPatients);
router.get('/:id', getPatientById);
router.put('/:id', updatePatientValidator, validate, updatePatient);
router.get('/:id/history', getPatientHistory);

export default router;
