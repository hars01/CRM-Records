import { User } from '../models/User.js';
import { createError } from '../middleware/errorHandler.js';

export async function getProfile(req, res, next) {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) return next(createError('User not found', 404));
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const userId = req.user._id;
    const user = await User.findByIdAndUpdate(userId, req.body, { new: true }).select('-password');
    if (!user) return next(createError('User not found', 404));
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}
