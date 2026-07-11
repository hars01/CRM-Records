import jwt from 'jsonwebtoken';
import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import { createError } from '../middleware/errorHandler.js';
import { config } from '../config/index.js';

const generateTokenResponse = (user, statusCode, res) => {
  const token = jwt.sign({ id: user._id, role: user.role }, config.JWT_SECRET, {
    expiresIn: config.JWT_EXPIRE,
  });

  const options = {
    expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
    httpOnly: true,
  };

  res.status(statusCode).cookie('token', token, options).json({
    success: true,
    token,
    data: user,
  });
};

export const ownerActivate = async (req, res, next) => {
  try {
    const { accessCode, name, email, password } = req.body;
    
    // Check if owner with this access code exists
    const owner = await User.findOne({ accessCode, role: 'OWNER', isFirstLogin: true });
    
    if (!owner) {
      return next(createError('Invalid access code or account already activated', 400));
    }

    owner.name = name;
    owner.email = email;
    owner.password = password;
    owner.isFirstLogin = false;
    await owner.save();

    await AuditLog.create({
      action: 'Owner Activated',
      performedBy: owner._id,
      targetUser: owner._id
    });

    generateTokenResponse(owner, 200, res);
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return next(createError('Please provide email and password', 400));
    }

    const user = await User.findOne({ email }).select('+password');
    if (!user || user.isDeleted) {
      return next(createError('Invalid credentials', 401));
    }

    if (user.role === 'OWNER' && user.isFirstLogin) {
       return next(createError('Account not activated. Please use the activation link.', 401));
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return next(createError('Invalid credentials', 401));
    }

    await AuditLog.create({
      action: 'Login',
      performedBy: user._id
    });

    generateTokenResponse(user, 200, res);
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res, next) => {
  res.cookie('token', 'none', {
    expires: new Date(Date.now() + 10 * 1000),
    httpOnly: true,
  });
  res.status(200).json({ success: true, data: {} });
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    res.status(200).json({ success: true, data: user });
  } catch (error) {
    next(error);
  }
};
