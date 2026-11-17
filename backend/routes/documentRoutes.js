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

const uploadAnyDocument = (req, res, next) => {
  upload.fields([{ name: 'file', maxCount: 1 }, { name: 'document', maxCount: 1 }])(req, res, (err) => {
    if (err) return next(err);
    if (req.files) {
      if (req.files.file && req.files.file[0]) {
        req.file = req.files.file[0];
      } else if (req.files.document && req.files.document[0]) {
        req.file = req.files.document[0];
      }
    }
    next();
  });
};

router.get('/', getDocumentsValidator, validate, getAllDocuments);
router.get('/my', getDocumentsValidator, validate, getAllDocuments);
router.post('/', uploadAnyDocument, uploadDocument);
router.post('/upload', uploadAnyDocument, uploadDocument);
router.get('/:id', getDocumentById);
router.delete('/:id', deleteDocument);

export default router;
