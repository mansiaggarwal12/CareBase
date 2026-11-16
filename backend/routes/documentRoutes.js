import express from 'express';
import {
  uploadDocument,
  getAllDocuments,
  getDocumentById,
  deleteDocument,
} from '../controllers/documentController.js';
import { protect } from '../middleware/authMiddleware.js';
import upload from '../middleware/uploadMiddleware.js';
import { getDocumentsValidator } from '../validators/documentValidator.js';
import validate from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', getDocumentsValidator, validate, getAllDocuments);
router.get('/my', getDocumentsValidator, validate, getAllDocuments);
router.post('/', upload.single('file'), uploadDocument);
router.post('/upload', upload.single('file'), uploadDocument);
router.get('/:id', getDocumentById);
router.delete('/:id', deleteDocument);

export default router;
