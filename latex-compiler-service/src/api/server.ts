import express, { type Request, type Response } from 'express';
import cors from 'cors';
import { LatexCompiler } from '../core/compiler.ts'; // Import from Core
import { register } from '../utils/metrics.ts';      // Import from Utils
import { logEvent } from '../utils/logger.ts';
import { concurrencyLimit, validateCompileRequest } from './middleware.ts';

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize the Brain
const compiler = new LatexCompiler();

// --- CONFIGURATION ---
app.use(cors());
app.use(express.json({ limit: '5mb' })); // Body parser

// --- ROUTES ---

// 1. HEALTH CHECK (For Kubernetes/Docker)
app.get('/health', async (req, res) => {
    const isDockerUp = await compiler.checkHealth();
    if (isDockerUp) res.status(200).send("OK");
    else res.status(503).send("Docker Unavailable");
});

// 2. METRICS (For Prometheus)
app.get('/metrics', async (req, res) => {
    res.set('Content-Type', register.contentType);
    res.end(await register.metrics());
});

// 3. COMPILE (The Main Event)
app.post('/compile', concurrencyLimit, validateCompileRequest, async (req: Request, res: Response): Promise<void> => {
    try {
        const { source } = req.body;
        
        // Run the Job
        const result = await compiler.compile(source);

        // Map to API Response
        const responsePayload = {
            job_id: result.job_id,
            status: result.status,
            compile_time_ms: result.compile_time_ms,
            pdf: result.pdf ? result.pdf.toString('base64') : null,
            errors: result.errors
        };

        // Determine Status Code
        if (result.status === 'failed' && result.errors.some(e => e.type === 'system')) {
            res.status(500).json(responsePayload);
        } else {
            res.status(200).json(responsePayload);
        }

    } catch (err) {
        logEvent('API', 'CRASH', 'error', 'Unhandled exception', { error: (err as Error).message });
        res.status(500).json({ error: "Internal Server Error" });
    }
});

// --- STARTUP ---
// if (require.main === module) {
    app.listen(PORT, () => {
        logEvent('SYSTEM', 'STARTUP', 'info', `🚀 Compiler Service running on port ${PORT}`);
    });
// }