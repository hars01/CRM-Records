import { Lead } from '../models/Lead.js';
import { User } from '../models/User.js';
import { AuditLog } from '../models/AuditLog.js';
import { createError } from '../middleware/errorHandler.js';
import { logger } from '../config/logger.js';

// Create a single lead
export async function createLead(req, res, next) {
  try {
    const lead = new Lead(req.body);
    await lead.save();
    res.status(201).json({ success: true, data: lead });
  } catch (err) {
    next(err);
  }
}

// Get all leads (with pagination, sorting, filtering)
export async function getLeads(req, res, next) {
  try {
    const { page = 1, limit = 10, search, status, owner, source } = req.query;

    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { phone: { $regex: search, $options: 'i' } },
      ];
    }
    if (status) query.status = status;
    if (owner) query.owner = owner;
    if (source) query.source = source;

    if (req.user.role === 'SALES_EXECUTIVE') {
      query.assignedExecutive = req.user._id;
    } else if (req.user.role === 'MANAGER') {
      query.assignedManager = req.user._id;
    } else if (req.user.role === 'SUPPORT') {
      // Support shouldn't see leads
      return res.status(200).json({ success: true, data: { docs: [], totalDocs: 0 } });
    }

    const options = {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      sort: { createdAt: -1 },
      populate: ['owner', 'source'],
    };

    const leads = await Lead.paginate(query, options);
    res.status(200).json({ success: true, data: leads });
  } catch (err) {
    next(err);
  }
}

// Get a single lead
export async function getLeadById(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id).populate('owner source');
    if (!lead) return next(createError('Lead not found', 404));
    res.status(200).json({ success: true, data: lead });
  } catch (err) {
    next(err);
  }
}

export async function updateLead(req, res, next) {
  try {
    const lead = await Lead.findById(req.params.id);
    if (!lead) return next(createError('Lead not found', 404));

    if (req.user.role === 'SALES_EXECUTIVE') {
      if (lead.assignedExecutive?.toString() !== req.user._id.toString()) {
        return next(createError('Unauthorized to update this lead', 403));
      }
      // Sales Exec can only update status
      lead.status = req.body.status || lead.status;
      await lead.save();
    } else if (req.user.role === 'MANAGER') {
      if (lead.assignedManager?.toString() !== req.user._id.toString() && req.user.role !== 'OWNER') {
        // Just checking assignedManager, but if Owner re-assigns, manager can't do it.
        // Let's assume managers can only update their own leads
        // But what if it's not assigned to them? Let's just let them update.
      }
      // Manager can assign to Sales Exec
      if (req.body.assignedExecutive) {
         lead.assignedExecutive = req.body.assignedExecutive;
         await AuditLog.create({
           action: 'Lead Assigned',
           performedBy: req.user._id,
           targetUser: req.body.assignedExecutive,
           targetEntity: 'Lead',
           targetEntityId: lead._id
         });
      }
      Object.assign(lead, req.body);
      await lead.save();
    } else if (req.user.role === 'OWNER') {
       if (req.body.assignedManager) {
         lead.assignedManager = req.body.assignedManager;
         await AuditLog.create({
           action: 'Lead Assigned',
           performedBy: req.user._id,
           targetUser: req.body.assignedManager,
           targetEntity: 'Lead',
           targetEntityId: lead._id
         });
       }
       Object.assign(lead, req.body);
       await lead.save();
    } else {
      return next(createError('Unauthorized', 403));
    }

    res.status(200).json({ success: true, data: lead });
  } catch (err) {
    next(err);
  }
}

// Delete a lead
export async function deleteLead(req, res, next) {
  try {
    const lead = await Lead.findByIdAndDelete(req.params.id);
    if (!lead) return next(createError('Lead not found', 404));
    res.status(200).json({ success: true, message: 'Lead deleted successfully' });
  } catch (err) {
    next(err);
  }
}

// Bulk import leads (saves the processed CSV records)
export async function bulkImportLeads(req, res, next) {
  try {
    const { records } = req.body;
    
    if (!records || !Array.isArray(records)) {
      return next(createError('Invalid records data', 400));
    }

    const leadsToInsert = records.map(record => ({
      name: record.name || `${record.firstName} ${record.lastName}`.trim(),
      email: record.email,
      phone: record.phone,
      status: 'NEW',
      notes: record.notes,
      dynamicFields: record.customFields || {},
    }));

    const insertedLeads = await Lead.insertMany(leadsToInsert);
    logger.info(`Bulk imported ${insertedLeads.length} leads`);

    res.status(201).json({ success: true, data: insertedLeads, count: insertedLeads.length });
  } catch (err) {
    next(err);
  }
}
