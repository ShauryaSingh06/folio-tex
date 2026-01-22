import client from 'prom-client';

// 1. Initialize Registry
const register = new client.Registry();

// 2. Define Metrics (The "Vital Signs")

// Counter: Total Jobs
export const jobCounter = new client.Counter({
  name: 'compile_jobs_total',
  help: 'Total number of compile jobs processed',
  labelNames: ['status'], // 'success' or 'failure'
});

// Counter: Failure Breakdown (Low Cardinality!)
export const failureCounter = new client.Counter({
  name: 'compile_failures_total',
  help: 'Total number of failed jobs by type',
  labelNames: ['type'], // 'syntax', 'timeout', 'system', 'memory'
});

// Histogram: Duration (Performance)
export const durationHistogram = new client.Histogram({
  name: 'compile_duration_seconds',
  help: 'Time taken to compile a job',
  buckets: [0.5, 1, 2, 5, 10, 20], // Buckets relevant to LaTeX (0.5s to 20s)
});

// Counter: Cleanup Issues (Resource Leaks)
export const cleanupFailureCounter = new client.Counter({
  name: 'cleanup_failures_total',
  help: 'Number of times workspace cleanup failed',
});

// Register all
register.registerMetric(jobCounter);
register.registerMetric(failureCounter);
register.registerMetric(durationHistogram);
register.registerMetric(cleanupFailureCounter);

export { register };