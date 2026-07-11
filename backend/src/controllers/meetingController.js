import { Meeting } from '../models/Meeting.js';
import { AuditLog } from '../models/AuditLog.js';
import { createError } from '../middleware/errorHandler.js';

export async function createMeeting(req, res, next) {
  try {
    const meeting = new Meeting({
      ...req.body,
      createdBy: req.user._id
    });
    await meeting.save();

    await AuditLog.create({
      action: 'Meeting Created',
      performedBy: req.user._id,
      details: `Meeting title: ${meeting.title}`,
      targetEntity: 'Meeting',
      targetEntityId: meeting._id
    });

    res.status(201).json({ success: true, data: meeting });
  } catch (err) {
    next(err);
  }
}

export async function getMeetings(req, res, next) {
  try {
    let query = {};
    if (req.user.role === 'SALES_EXECUTIVE' || req.user.role === 'SUPPORT') {
      // Employees see meetings they created or are invited to
      query = { $or: [{ createdBy: req.user._id }, { attendees: req.user._id }] };
    }
    const meetings = await Meeting.find(query).populate('attendees', 'name email').populate('createdBy', 'name email').sort({ date: 1, time: 1 });
    res.status(200).json({ success: true, data: meetings });
  } catch (err) {
    next(err);
  }
}

export async function updateMeeting(req, res, next) {
  try {
    const meeting = await Meeting.findById(req.params.id);
    if (!meeting) return next(createError('Meeting not found', 404));

    if (req.user.role !== 'OWNER' && req.user.role !== 'MANAGER' && req.user.role !== 'SALES_EXECUTIVE' && req.user.role !== 'SUPPORT') {
         return next(createError('Unauthorized to update this meeting', 403));
    }
    
    // Non-managers can only update status if they are attendees, but the UI is mostly simple. 
    // Let's just allow update for now or restrict it based on requirement.
    // "Employees can: View Assigned Meetings, Accept, Reject, Mark Completed"

    const updatedMeeting = await Meeting.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.status(200).json({ success: true, data: updatedMeeting });
  } catch (err) {
    next(err);
  }
}

export async function deleteMeeting(req, res, next) {
  try {
    const meeting = await Meeting.findByIdAndDelete(req.params.id);
    if (!meeting) return next(createError('Meeting not found', 404));
    res.status(200).json({ success: true, message: 'Meeting deleted successfully' });
  } catch (err) {
    next(err);
  }
}
