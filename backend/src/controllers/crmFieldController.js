import { CRMField } from '../models/CRMField.js';
import { createError } from '../middleware/errorHandler.js';

export async function createCRMField(req, res, next) {
  try {
    const field = new CRMField(req.body);
    await field.save();
    res.status(201).json({ success: true, data: field });
  } catch (err) {
    next(err);
  }
}

export async function getCRMFields(req, res, next) {
  try {
    const fields = await CRMField.find().sort({ displayOrder: 1, createdAt: -1 });
    res.status(200).json({ success: true, data: fields });
  } catch (err) {
    next(err);
  }
}

export async function updateCRMField(req, res, next) {
  try {
    const field = await CRMField.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!field) return next(createError('Field not found', 404));
    res.status(200).json({ success: true, data: field });
  } catch (err) {
    next(err);
  }
}

export async function deleteCRMField(req, res, next) {
  try {
    const field = await CRMField.findByIdAndDelete(req.params.id);
    if (!field) return next(createError('Field not found', 404));
    res.status(200).json({ success: true, message: 'Field deleted' });
  } catch (err) {
    next(err);
  }
}
