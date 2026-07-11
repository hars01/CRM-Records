import { buildSystemPrompt, buildUserPrompt } from '../utils/promptBuilder.js';
import { sendPrompt } from './llmClient.js';
import { parseLLMResponse } from '../utils/responseParser.js';
import { config } from '../config/index.js';
import { logger } from '../config/logger.js';

export async function extractCRMFields(parsedCsv) {
  const startTime = Date.now();
  const { headers, rows } = parsedCsv;
  const batchSize = config.MAX_ROWS_PER_BATCH;

  logger.info(`Starting CRM extraction: ${rows.length} rows, batch size ${batchSize}`);

  const systemPrompt = buildSystemPrompt();
  const allLeads = [];
  const allSkipped = [];

  // Split into batches
  const batches = [];
  for (let i = 0; i < rows.length; i += batchSize) {
    batches.push(rows.slice(i, i + batchSize));
  }

  logger.info(`Processing ${batches.length} batch(es)...`);

  for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
    const batch = batches[batchIndex];
    const batchStartIndex = batchIndex * batchSize;

    logger.debug(`Processing batch ${batchIndex + 1}/${batches.length} (rows ${batchStartIndex}–${batchStartIndex + batch.length - 1})`);

    try {
      const userPrompt = buildUserPrompt(headers, batch);
      const rawResponse = await sendPrompt(systemPrompt, userPrompt);

      const { leads, skipped } = parseLLMResponse(rawResponse, batchStartIndex, batch);
      allLeads.push(...leads);
      allSkipped.push(...skipped);

      logger.debug(`Batch ${batchIndex + 1}: ${leads.length} imported, ${skipped.length} skipped`);
    } catch (err) {
      logger.error(`Batch ${batchIndex + 1} failed entirely`, { error: err.message });

      // Mark all rows in this batch as skipped
      batch.forEach((row, i) => {
        allSkipped.push({
          row_index: batchStartIndex + i,
          original_data: row,
          reason: `Processing error: ${err.message}`,
        });
      });
    }
  }

  const processingTime = Date.now() - startTime;
  logger.info(`Extraction complete: ${allLeads.length} imported, ${allSkipped.length} skipped in ${processingTime}ms`);

  return {
    records: allLeads,
    totalImported: allLeads.length,
    totalSkipped: allSkipped.length,
    skippedRows: allSkipped,
    processingTime,
  };
}
