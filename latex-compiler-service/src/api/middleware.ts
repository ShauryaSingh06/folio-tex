// src/api/middleware.ts
import type { Request, Response, NextFunction } from 'express';
import { logEvent } from '../utils/logger.ts';

// 1. CONCURRENCY GUARD
const MAX_CONCURRENT_JOBS = 5;
let activeJobs = 0;

export const concurrencyLimit = (req: Request, res: Response, next: NextFunction) => {
    if (activeJobs >= MAX_CONCURRENT_JOBS) {
        logEvent('SYSTEM', 'THROTTLED', 'warn', 'Max concurrency reached');
        res.status(503).json({
            error: 'Service is busy. Please try again later.',
            retry_after: 5
        });
        return;
    }

    activeJobs++;
    
    // Decrement when request finishes (success, fail, or crash)
    res.on('finish', () => activeJobs--);
    res.on('close', () => activeJobs--); // Handle aborted connections
    
    next();
};

// 2. INPUT VALIDATOR
export const validateCompileRequest = (req: Request, res: Response, next: NextFunction) => {
    const { source } = req.body;

    if (!source || typeof source !== 'string') {
        res.status(400).json({ error: "Missing or invalid 'source' field" });
        return;
    }

    if (source.length > 1024 * 1024) { // 1MB Limit
        res.status(400).json({ error: "Source code too large (Max 1MB)" });
        return;
    }

    next();
};