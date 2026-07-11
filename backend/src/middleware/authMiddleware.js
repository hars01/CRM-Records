import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { createError } from './errorHandler.js';
import { config } from '../config/index.js';

export const protect = async (req, res, next) => {
  try {
    let token;
    
    // Check headers or cookies
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    } else if (req.cookies?.token) {
      token = req.cookies.token;
    }

    if (!token) {
      return next(createError('Not authorized to access this route', 401));
    }

    try {
      const decoded = jwt.verify(token, config.JWT_SECRET);
      req.user = await User.findById(decoded.id).select('-password');
      if (!req.user || req.user.isDeleted) {
        return next(createError('User not found or deleted', 401));
      }
      next();
    } catch (err) {
      return next(createError('Not authorized to access this route', 401));
    }
  } catch (err) {
    next(err);
  }
};

export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(createError(`User role ${req.user.role} is not authorized to access this route`, 403));
    }
    next();
  };
};
