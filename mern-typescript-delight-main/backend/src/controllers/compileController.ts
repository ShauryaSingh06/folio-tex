
import { Request, Response } from 'express';
import fetch from 'node-fetch'; // or use native fetch if Node 18+
import { AuthRequest } from '../types';

export const compileLatex = async (req: AuthRequest, res: Response) => {
    try {
        const { latexContent } = req.body;

        if (!latexContent) {
            return res.status(400).json({ error: 'No LaTeX content provided' });
        }

        const apiKey = process.env.LOVABLE_API_KEY;
        if (!apiKey) {
            console.error('LOVABLE_API_KEY not configured');
            return res.status(500).json({ error: 'Server configuration error' });
        }

        console.log('Compiling LaTeX document...');

        const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                model: 'google/gemini-3-flash-preview',
                messages: [
                    {
                        role: 'system',
                        content: `You are a LaTeX to HTML compiler. Convert the given LaTeX document to clean, styled HTML. Output ONLY valid HTML - no markdown, no code fences. Render sections, text formatting, lists, and wrap math in appropriate tags.`
                    },
                    {
                        role: 'user',
                        content: `Convert this LaTeX to HTML:\n\n${latexContent}`
                    }
                ],
                max_tokens: 8000,
                temperature: 0.1,
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error('AI Gateway error:', errorText);
            return res.status(500).json({ error: 'Failed to compile LaTeX' });
        }

        const data: any = await response.json();
        let htmlOutput = data.choices?.[0]?.message?.content || '';
        htmlOutput = htmlOutput.replace(/```html\n?/gi, '').replace(/```\n?/gi, '').trim();

        console.log('LaTeX compiled successfully');

        res.json({ html: htmlOutput });

    } catch (error: any) {
        console.error('Error compiling LaTeX:', error);
        res.status(500).json({ error: error.message || 'Internal server error' });
    }
};
