import asyncHandler from '../utils/asyncHandler.js';
import ApiError from '../utils/ApiError.js';
import { verifyToken } from '../utils/generateToken.js';
import User from '../models/User.js';

export const protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    throw new ApiError(401, 'Not authorized, no token');
  }

  const decoded = verifyToken(token);
  req.user = await User.findById(decoded.id).select('-password');

  if (!req.user) {
    throw new ApiError(401, 'User not found');
  }

  if (!req.user.isActive) {
    throw new ApiError(401, 'Account is deactivated');
  }

  next();
});
