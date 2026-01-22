import Docker from 'dockerode';
import fs from 'fs-extra';
import * as path from 'path';
import * as os from 'os';
import { v4 as uuidv4 } from 'uuid';
import type { CompileResult, JobStatus } from '../utils/types.ts';
import { logEvent } from '../utils/logger.ts';
import { jobCounter, failureCounter, durationHistogram, cleanupFailureCounter } from '../utils/metrics.ts';

export class LatexCompiler {
    private docker: Docker;
    private readonly IMAGE_NAME = 'latex-sandbox';
    private readonly TIMEOUT_MS = 20000;

    constructor() {
        this.docker = new Docker();
    }

    // --- HEALTH CHECK (Required by Step 3.5) ---
    async checkHealth(): Promise<boolean> {
        try {
            await this.docker.ping();
            return true;
        } catch (e) {
            return false;
        }
    }

    async compile(sourceCode: string): Promise<CompileResult> {
        const jobId = uuidv4();

        // METRICS: Start Timer
        const endTimer = durationHistogram.startTimer();

        // LOG: State Transition -> CREATED
        logEvent(jobId, 'CREATED', 'info', 'Job created', { code_length: sourceCode.length });

        let status: JobStatus = 'created';
        const tempDir = path.join(os.tmpdir(), `latex-job-${jobId}`);

        const result: CompileResult = {
            job_id: jobId,
            status: 'created',
            compile_time_ms: 0,
            pdf: null,
            logs: null,
            errors: []
        };

        let container: Docker.Container | null = null;

        try {
            if (!sourceCode.trim()) throw new Error("Source code is empty");

            await fs.ensureDir(tempDir);
            await fs.writeFile(path.join(tempDir, 'main.tex'), sourceCode);

            status = 'running';

            // LOG: State Transition -> RUNNING
            logEvent(jobId, 'RUNNING', 'info', 'Container starting', {
                image: this.IMAGE_NAME,
                timeout_ms: this.TIMEOUT_MS
            });

            container = await this.docker.createContainer({
                Image: this.IMAGE_NAME,
                Cmd: ['pdflatex', '-interaction=nonstopmode', '-file-line-error', '-no-shell-escape', 'main.tex'],
                WorkingDir: '/workspace',
                Tty: false,
                NetworkDisabled: true,
                HostConfig: {
                    Binds: [`${tempDir}:/workspace:rw`],
                    NanoCpus: 500000000,
                    Memory: 128 * 1024 * 1024,
                    ReadonlyRootfs: true,
                    AutoRemove: false
                }
            });

            await container.start();

            const jobPromise = container.wait();
            const timeoutPromise = new Promise((_, reject) =>
                setTimeout(() => reject(new Error('TIMEOUT')), this.TIMEOUT_MS)
            );

            try {
                await Promise.race([jobPromise, timeoutPromise]);
            } catch (err) {
                if ((err as Error).message === 'TIMEOUT') {
                    // METRICS: Specific Failure
                    failureCounter.inc({ type: 'timeout' });
                    result.errors.push({ type: 'timeout', message: 'Time Limit Exceeded' });
                    await container.kill().catch(() => { });
                } else {
                    throw err;
                }
            }

            status = 'collecting';
            // LOG: State Transition -> COLLECTING
            logEvent(jobId, 'COLLECTING', 'info', 'Collecting outputs');



            // 1. Get the logs first
            if (container) {
                const logsBuffer = await container.logs({ stdout: true, stderr: true });
                result.logs = logsBuffer.toString();

                // ✅ Always parse errors, even if a PDF might exist
                const parsedErrors = parseLogs(result.logs); 
                if (parsedErrors.length > 0) {
                    result.errors.push(...parsedErrors);
                }
            }

            // 2. Check if PDF exists
            const pdfPath = path.join(tempDir, 'main.pdf');
            const pdfExists = await fs.pathExists(pdfPath);

            if (pdfExists) {
                result.pdf = await fs.readFile(pdfPath);
            }

            // 3. DECISION TIME: What is the status?
            if (result.errors.length > 0) {
                // 🛑 If we have log errors, mark it FAILED so frontend shows squigglies.
                // (Even if a PDF exists, it's likely broken/incomplete)
                status = 'failed'; 
                logEvent(jobId, 'FAILED', 'warn', 'Compilation finished with syntax errors', { count: result.errors.length });
            } 
            else if (pdfExists) {
                // 🎉 PDF exists AND no errors = True Success
                status = 'finished';
                jobCounter.inc({ status: 'success' });
                logEvent(jobId, 'FINISHED', 'info', 'Compilation success', { pdf_size: result.pdf!.length });
            } 
            else {
                // ☠️ No PDF and No Logs? (Rare, but possible system crash)
                status = 'failed';
                if (result.errors.length === 0) {
                     result.errors.push({ type: 'system', message: 'No PDF output produced' });
                }
                logEvent(jobId, 'FAILED', 'error', 'No PDF output');
            }
            // if (container) {
            //     const logsBuffer = await container.logs({ stdout: true, stderr: true });
            //     result.logs = logsBuffer.toString();

            //     const parsedErrors = parseLogs(result.logs);
            //     if (parsedErrors.length > 0) {
            //         result.errors.push(...parsedErrors);
            //     }

            //     // console.log("🛑 ---------------- DEBUG LOGS ---------------- 🛑");
            //     // console.log(result.logs);
            //     // console.log("🛑 -------------------------------------------- 🛑");
            // }

            // const pdfPath = path.join(tempDir, 'main.pdf');
            // if (await fs.pathExists(pdfPath)) {
            //     result.pdf = await fs.readFile(pdfPath);
            //     status = 'finished';

            //     // METRICS: Success
            //     jobCounter.inc({ status: 'success' });
            //     logEvent(jobId, 'FINISHED', 'info', 'Compilation success', { pdf_size: result.pdf.length });

            // } else {
            //     status = 'failed';
            //     if (result.errors.length === 0) {
            //         // METRICS: Syntax Failure
            //         failureCounter.inc({ type: 'syntax' });
            //         result.errors.push({ type: 'syntax', message: 'Compilation failed' });
            //     }
            //     logEvent(jobId, 'FAILED', 'error', 'Compilation failed', { error_count: result.errors.length });
            // }

        } catch (err) {
            status = 'failed';
            // METRICS: System Failure
            failureCounter.inc({ type: 'system' });
            jobCounter.inc({ status: 'failure' });

            const msg = (err as Error).message;
            result.errors.push({ type: 'system', message: msg });

            logEvent(jobId, 'FAILED', 'error', 'System exception', { error: msg });
        } finally {
            // METRICS: Stop Timer
            const durationSeconds = endTimer();
            result.compile_time_ms = durationSeconds * 1000;

            // CLEANUP
            if (container) {
                try {
                    const info = await container.inspect();
                    if (info.State.Running) await container.kill();
                    await container.remove();
                } catch (e) { /* Warning only */ }
            }

            try {
                await fs.remove(tempDir);
                // LOG: State Transition -> CLEANUP
                logEvent(jobId, 'CLEANUP', 'info', 'Workspace removed');
            } catch (e) {
                cleanupFailureCounter.inc(); // Critical Metric
                logEvent(jobId, 'CLEANUP', 'error', 'Cleanup failed', { error: (e as Error).message });
            }

            result.status = status;
        }

        return result;
    }
}

/**
 * Helper to parse the log and find line numbers for errors.
 */
function parseLogs(log: string): Array<{ type: string; message: string; line?: number }> {
  const errors: Array<{ type: string; message: string; line?: number }> = [];
  const lines = log.split('\n');
  
  // New standardized Regex: matches "./main.tex:53: Error message"
  // It captures: Group 1 (Line Num), Group 2 (Message)
  const errorRegex = /^.*?:(\d+):\s*(.*)$/;

  for (const line of lines) {
    const match = line.match(errorRegex);
    if (match) {
      const lineNumber = parseInt(match[1]!);
      const errorMessage = match[2] || '';

      // Filter out noisy "Reference" warnings if you want, or keep everything
      errors.push({
        type: 'error',
        message: errorMessage,
        line: lineNumber
      });
    }
  }

  return errors;
}