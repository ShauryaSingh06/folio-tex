
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles, Loader2, Check } from "lucide-react";

interface AiAssistModalProps {
    isOpen: boolean;
    onClose: () => void;
    onInsert: (latex: string) => void;
}

export default function AiAssistModal({ isOpen, onClose, onInsert }: AiAssistModalProps) {
    const [prompt, setPrompt] = useState('');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleGenerate = async () => {
        if (!prompt.trim()) return;

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            // Direct call to AI Service
            const res = await fetch('http://localhost:3002/generate-latex', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ prompt }),
            });

            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Failed to generate');

            setResult(data.latex);
        } catch (err) {
            setError((err as Error).message);
        } finally {
            setLoading(false);
        }
    };

    const handleInsert = () => {
        if (result) {
            onInsert(result);
            handleClose();
        }
    };

    const handleClose = () => {
        onClose();
        setPrompt('');
        setResult(null);
        setError(null);
    };

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && handleClose()}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-600 bg-clip-text text-transparent">
                        <Sparkles className="h-5 w-5 text-purple-500" />
                        AI Assistant
                    </DialogTitle>
                    <DialogDescription>
                        Describe what you want to add to your LaTeX document.
                    </DialogDescription>
                </DialogHeader>

                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Input
                            placeholder="e.g., '3x3 identity matrix' or 'colored box'"
                            value={prompt}
                            onChange={(e) => setPrompt(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleGenerate()}
                            disabled={loading}
                            className="bg-secondary/50 border-white/10"
                        />
                    </div>

                    {error && (
                        <div className="p-3 text-sm text-red-500 bg-red-500/10 border border-red-500/20 rounded-md">
                            {error}
                        </div>
                    )}

                    {result && (
                        <div className="space-y-2">
                            <label className="text-xs font-medium text-muted-foreground uppercase">Preview</label>
                            <div className="p-4 rounded-md bg-secondary/50 border border-white/10 overflow-auto max-h-[200px]">
                                <code className="text-sm font-mono text-green-400 whitespace-pre-wrap">
                                    {result}
                                </code>
                            </div>
                        </div>
                    )}
                </div>

                <DialogFooter className="gap-2 sm:gap-0">
                    <Button variant="ghost" onClick={handleClose}>
                        Cancel
                    </Button>
                    {result ? (
                        <Button onClick={handleInsert} className="bg-green-600 hover:bg-green-700 text-white">
                            <Check className="mr-2 h-4 w-4" />
                            Insert Code
                        </Button>
                    ) : (
                        <Button
                            onClick={handleGenerate}
                            disabled={loading || !prompt.trim()}
                            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white hover:opacity-90"
                        >
                            {loading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Generating...
                                </>
                            ) : (
                                <>
                                    <Sparkles className="mr-2 h-4 w-4" />
                                    Generate
                                </>
                            )}
                        </Button>
                    )}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
