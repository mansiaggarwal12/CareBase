import express from 'express';
import {
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  updateMyProfile,
  toggleActive,
} from '../controllers/userController.js';
import { protect } from '../middleware/authMiddleware.js';
import { authorize } from '../middleware/roleMiddleware.js';
import {
  getUsersValidator,
  updateUserValidator,
  updateProfileValidator,
} from '../validators/userValidator.js';import validate from '../middleware/validationMiddleware.js';

const router = express.Router();

router.use(protect);

router.get('/', authorize('admin'), getUsersValidator, validate, getAllUsers);
router.put('/me', updateProfileValidator, validate, updateMyProfile);
router.get('/:id', authorize('admin'), getUserById);
router.put('/:id', authorize('admin'), updateUserValidator, validate, updateUser);
router.patch('/:id/toggle-active', authorize('admin'), toggleActive);
router.delete('/:id', authorize('admin'), deleteUser);

export default router;
