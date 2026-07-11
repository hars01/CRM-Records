import { z } from 'zod';
import { CRM_STATUSES, DATA_SOURCES } from '../types/crm.js';
import { logger } from '../config/logger.js';

// Zod schema for LLM output validation
const crmLeadSchema = z.object({
  created_at: z.string().default(() => new Date().toISOString()),
  name: z.string().default(''),
  email: z.string().default(''),
  country_code: z.string().default('+91'),
  mobile_without_country_code: z.string().default(''),
  company: z.string().default(''),
  city: z.string().default(''),
  state: z.string().default(''),
  country: z.string().default('India'),
  lead_owner: z.string().default(''),
  crm_status: z
    .string()
    .transform((val) => {
      const upper = val.toUpperCase();
      return CRM_STATUSES.includes(upper) ? upper : 'NEW';
    })
    .default('NEW'),
  crm_note: z.string().default(''),
  data_source: z
    .string()
    .transform((val) => {
      const upper = val.toUpperCase();
      return DATA_SOURCES.includes(upper) ? upper : 'OTHER';
    })
    .default('OTHER'),
  possession_time: z.string().default(''),
  description: z.string().default(''),
  _skip: z.boolean().optional(),
  _skip_reason: z.string().optional(),
});

function extractJSON(text) {
  // Remove markdown code blocks if present
  let cleaned = text.trim();
  cleaned = cleaned.replace(/^```(?:json)?\s*/i, '').replace(/\s*```\s*$/, '');

  // Find first [ and last ] to extract the array
  const start = cleaned.indexOf('[');
  const end = cleaned.lastIndexOf(']');

  if (start === -1 || end === -1 || end <= start) {
    throw new Error('No valid JSON array found in LLM response');
  }

  return cleaned.slice(start, end + 1);
}

export function parseLLMResponse(rawText, batchStartIndex, originalRows) {
  const leads = [];
  const skipped = [];

  let parsed;

  try {
    const jsonText = extractJSON(rawText);
    parsed = JSON.parse(jsonText);

    if (!Array.isArray(parsed)) {
      throw new Error('LLM response is not a JSON array');
    }
  } catch (err) {
    logger.error('Failed to parse LLM JSON response', { error: err.message, rawText: rawText.slice(0, 500) });
    // Skip the entire batch
    originalRows.forEach((row, i) => {
      skipped.push({
        row_index: batchStartIndex + i,
        original_data: row,
        reason: `AI processing error: ${err.message}`,
      });
    });
    return { leads, skipped };
  }

  parsed.forEach((item, i) => {
    const rowIndex = batchStartIndex + i;
    const originalRow = originalRows[i] ?? {};

    const result = crmLeadSchema.safeParse(item);

    if (!result.success) {
      logger.warn(`Row ${rowIndex}: Zod validation failed`, { errors: result.error.flatten() });
      skipped.push({
        row_index: rowIndex,
        original_data: originalRow,
        reason: `Validation error: ${result.error.errors.map((e) => e.message).join(', ')}`,
      });
      return;
    }

    const lead = result.data;

    // Apply skip logic: LLM flagged it, OR both email and mobile are empty
    if (lead._skip) {
      skipped.push({
        row_index: rowIndex,
        original_data: originalRow,
        reason: lead._skip_reason ?? 'Flagged as invalid by AI',
      });
      return;
    }

    if (!lead.email && !lead.mobile_without_country_code) {
      skipped.push({
        row_index: rowIndex,
        original_data: originalRow,
        reason: 'Missing both email and mobile number',
      });
      return;
    }

    // Strip internal fields before returning
    const { _skip: _s, _skip_reason: _sr, ...cleanLead } = lead;
    leads.push(cleanLead);
  });

  return { leads, skipped };
}
