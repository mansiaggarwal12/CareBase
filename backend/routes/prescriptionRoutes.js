import express from 'express';
import {
  createPrescription,
  getAllPrescriptions,
  getPrescriptionById,
  updatePrescription,
  deletePrescription,
} from '../controllers/prescriptionController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import {
  getPrescriptionsValidator,
  createPrescriptionValidator,
  updatePrescriptionValidator,
} from '../validators/prescriptionValidator.js';
import validate from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getPrescriptionsValidator, validate, getAllPrescriptions);
router.get('/my', getPrescriptionsValidator, validate, getAllPrescriptions);
router.post('/', authorize('doctor'), createPrescriptionValidator, validate, createPrescription);
router.get('/:id', getPrescriptionById);
router.put('/:id', authorize('doctor'), updatePrescriptionValidator, validate, updatePrescription);
router.delete('/:id', authorize('admin', 'doctor'), deletePrescription);

export default router;
