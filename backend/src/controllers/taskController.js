import { Task } from '../models/Task.js';
import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import { createError } from '../middleware/errorHandler.js';

export async function createTask(req, res, next) {
  try {
    const task = new Task({ ...req.body, assignedBy: req.user._id });
    await task.save();
    
    await AuditLog.create({
      action: 'Task Assigned',
      performedBy: req.user._id,
      targetUser: task.assignedTo,
      targetEntity: 'Task',
      targetEntityId: task._id
    });

    res.status(201).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
}

export async function getTasks(req, res, next) {
  try {
    const { leadId, assignedTo, status } = req.query;
    const query = {};
    if (leadId) query.leadId = leadId;
    if (assignedTo) query.assignedTo = assignedTo;
    if (status) query.status = status;

    if (req.user.role === 'SALES_EXECUTIVE' || req.user.role === 'SUPPORT') {
      query.assignedTo = req.user._id;
    } else if (req.user.role === 'MANAGER') {
      const team = await User.find({ managerId: req.user._id }).select('_id');
      const teamIds = team.map(u => u._id);
      teamIds.push(req.user._id);
      if (!query.assignedTo) {
        query.assignedTo = { $in: teamIds };
      }
    }

    const tasks = await Task.find(query).populate('leadId').populate('assignedTo', 'name email').sort({ dueDate: 1 });
    res.status(200).json({ success: true, data: tasks });
  } catch (err) {
    next(err);
  }
}

export async function updateTask(req, res, next) {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return next(createError('Task not found', 404));

    if (req.user.role === 'SALES_EXECUTIVE' || req.user.role === 'SUPPORT') {
      if (task.assignedTo.toString() !== req.user._id.toString()) {
        return next(createError('Unauthorized to update this task', 403));
      }
      // Employees can only update status
      task.status = req.body.status || task.status;
      await task.save();
    } else {
      Object.assign(task, req.body);
      await task.save();
    }

    res.status(200).json({ success: true, data: task });
  } catch (err) {
    next(err);
  }
}
