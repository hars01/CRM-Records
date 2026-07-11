import { User } from '../models/User.js';
import { createError } from '../middleware/errorHandler.js';

import { AuditLog } from '../models/AuditLog.js';

export async function createUser(req, res, next) {
  try {
    const { role } = req.body;
    
    if (req.user.role === 'MANAGER') {
      if (role === 'OWNER' || role === 'MANAGER') {
         return next(createError('Managers can only create Sales Executives or Support staff', 403));
      }
      req.body.managerId = req.user._id;
    } else if (req.user.role === 'OWNER') {
      if (role === 'OWNER') {
         return next(createError('Owners cannot create another Owner', 403));
      }
    } else {
      return next(createError('Unauthorized to create users', 403));
    }

    const user = new User(req.body);
    await user.save();
    
    await AuditLog.create({
      action: 'Employee Created',
      performedBy: req.user._id,
      targetUser: user._id
    });

    res.status(201).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function getUsers(req, res, next) {
  try {
    let query = { isDeleted: false };
    if (req.user.role === 'MANAGER') {
       query.managerId = req.user._id;
    } else if (req.user.role === 'SALES_EXECUTIVE' || req.user.role === 'SUPPORT') {
       query._id = req.user._id;
    }
    
    const users = await User.find(query).sort({ createdAt: -1 }).select('-password');
    res.status(200).json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
}

export async function updateUser(req, res, next) {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!user) return next(createError('User not found', 404));
    res.status(200).json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const targetUser = await User.findById(req.params.id);
    if (!targetUser || targetUser.isDeleted) return next(createError('User not found', 404));

    if (req.user.role === 'MANAGER') {
       if (targetUser.role === 'OWNER' || targetUser.role === 'MANAGER') {
           return next(createError('Managers cannot delete Owners or other Managers', 403));
       }
    } else if (req.user.role === 'OWNER') {
       if (targetUser.role === 'OWNER') {
           return next(createError('Owners cannot delete other Owners', 403));
       }
    } else {
       return next(createError('Unauthorized to delete users', 403));
    }

    // Soft delete
    targetUser.isDeleted = true;
    targetUser.isActive = false;
    await targetUser.save();

    await AuditLog.create({
      action: 'Employee Deleted',
      performedBy: req.user._id,
      targetUser: targetUser._id
    });

    res.status(200).json({ success: true, message: 'User deleted successfully' });
  } catch (err) {
    next(err);
  }
}
