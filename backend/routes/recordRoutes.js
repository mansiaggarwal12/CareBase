const express = require('express');
const {
  getRecords,
  getRecordById,
  createRecord,
  updateRecord,
  deleteRecord,
  downloadFile,
} = require('../controllers/recordController');
const { protect, authorize } = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

// File download route (no auth for direct link access, but could add auth)
router.get('/download/:filename', protect, downloadFile);

router
  .route('/')
  .get(protect, getRecords)
  // single() means one file with field name 'reportFile'
  .post(protect, authorize('admin', 'doctor'), upload.single('reportFile'), createRecord);

router
  .route('/:id')
  .get(protect, getRecordById)
  .put(protect, authorize('admin', 'doctor'), upload.single('reportFile'), updateRecord)
  .delete(protect, authorize('admin', 'doctor'), deleteRecord);

module.exports = router;
