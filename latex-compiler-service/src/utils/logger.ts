import winston from 'winston';

const { combine, timestamp, json, printf } = winston.format;

// 1. Define the Standard Log Format
// "Every log line MUST include job_id, state, timestamp"
const structuredFormat = combine(
  timestamp(),
  json() // Produces strict JSON output (easy for tools like Datadog/Splunk to parse)
);

// 2. Create the Logger Instance
export const logger = winston.createLogger({
  level: 'info',
  format: structuredFormat,
  defaultMeta: { component: 'latex-compiler' }, // Tag every log
  transports: [
    new winston.transports.Console() // Log to stdout (Docker best practice)
  ],
});

// Helper to enforce the schema
export const logEvent = (
    jobId: string, 
    state: string, 
    level: 'info' | 'warn' | 'error', 
    message: string, 
    meta: object = {}
) => {
    logger.log({
        level,
        message,
        job_id: jobId,
        state: state,
        ...meta
    });
};