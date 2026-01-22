import express, { type Request, type Response } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { GoogleGenerativeAI } from '@google/generative-ai';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 👇 LOAD DOTENV WITH ABSOLUTE PATH
dotenv.config({ path: path.resolve(__dirname, '../.env') });

// // 👇 ADD THIS DEBUG BLOCK 👇
// const apiKey = process.env.PORT;
// console.log("🛑 DEBUG: Checking API Key...");
// if (!apiKey) {
//     console.error("❌ CRITICAL ERROR: API Key is undefined! Check your .env file.");
// } else {
//     console.log(`✅ API Key loaded. Starts with: ${apiKey.substring(0, 8)}...`);
// }
// // 👆 -------------------- 👆

const app = express();
const PORT = process.env.PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

// 🛡️ Security: Dangerous LaTeX commands to block
const FORBIDDEN_COMMANDS = [
    '\\write18', '\\input', '\\include', '\\openout'
    //, '\\usepackage', '\\documentclass', '\\newwrite', '\\immediate'
];

app.post('/generate-latex', async (req: Request, res: Response): Promise<void> => {
    try {
        const { prompt } = req.body;

        if (!prompt) {
            res.status(400).json({ error: 'Prompt is required' });
            return;
        }

        // 🧠 System Prompt: Instruct AI to be a pure LaTeX machine
        const systemInstruction = `
            You are a LaTeX code generator. 
            User will describe what they want (e.g., "3x3 matrix", "red text").
            You must output ONLY the raw LaTeX code snippet.
            - Do NOT wrap the output in markdown code blocks (like \`\`\`latex).
            - Do NOT add explanations or chatter.
            - If the request is for math, wrap it in $...$ or $$...$$ appropriately.
            - If the request is unsafe or not about LaTeX, return "ERROR: Invalid request".
        `;

        const fullPrompt = `${systemInstruction}\n\nUser Request: ${prompt}`;

        const result = await model.generateContent(fullPrompt);
        const response = await result.response;
        let text = response.text().trim();

        // 🧹 Cleanup: Remove markdown code blocks if the AI ignores instruction
        text = text.replace(/^```latex\n?/, '').replace(/^```\n?/, '').replace(/```$/, '');

        // 🛡️ Validation: Check for forbidden commands
        const hasForbidden = FORBIDDEN_COMMANDS.some(cmd => text.includes(cmd));
        if (hasForbidden) {
            console.warn(`Blocked dangerous LaTeX generation: ${text}`);
             res.status(400).json({ error: 'Generated code contains unsafe commands.' });
             return;
        }

        res.json({ latex: text });

    } catch (error) {
        console.error('AI Service Error:', error);
        res.status(500).json({ error: 'Failed to generate LaTeX' });
    }
});

app.post('/fix-latex', async (req: Request, res: Response): Promise<void> => {
    try {
        const { code, errorLog } = req.body;

        if (!code || !errorLog) {
            res.status(400).json({ error: 'Code and Error Log are required' });
            return;
        }

        // 🧠 System Prompt: Debugger Persona
        const systemInstruction = `
            You are an expert LaTeX Debugger.
            Your task is to fix the syntax errors in the provided LaTeX code based on the error log.
            
            RULES:
            1. Return ONLY the fully corrected LaTeX code.
            2. Do NOT wrap output in markdown (no \`\`\`latex).
            3. Do NOT provide explanations.
            4. Preserve the user's content and formatting as much as possible. Only fix the syntax.
            5. If the code is already correct, return it as is.
        `;

        const fullPrompt = `
            ${systemInstruction}
            
            Error Log:
            ${errorLog}

            Broken LaTeX Code:
            ${code}
        `;

        const result = await model.generateContent(fullPrompt);
        const response = await result.response;
        let fixedCode = response.text().trim();

        // 🧹 Cleanup markdown if Gemini disobeys
        fixedCode = fixedCode.replace(/^```latex\n?/, '').replace(/^```\n?/, '').replace(/```$/, '');

        // 🛡️ Safety Check
        const FORBIDDEN_COMMANDS = ['\\write18', '\\input', '\\include', '\\openout'];
        const hasForbidden = FORBIDDEN_COMMANDS.some(cmd => fixedCode.includes(cmd));
        
        if (hasForbidden) {
             res.status(400).json({ error: 'Fixed code contains unsafe commands.' });
             return;
        }

        res.json({ fixedCode });

    } catch (error) {
        console.error('AI Fix Service Error:', error);
        res.status(500).json({ error: 'Failed to fix LaTeX code' });
    }
});

app.listen(PORT, () => {
    console.log(`🤖 AI Microservice running on port ${PORT}`);
});