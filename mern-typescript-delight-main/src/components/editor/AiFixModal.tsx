
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Wrench, Check, X } from "lucide-react";

interface AiFixModalProps {
    isOpen: boolean;
    onClose: () => void;
    originalCode: string;
    fixedCode: string;
    onApply: () => void;
}

export default function AiFixModal({ isOpen, onClose, originalCode, fixedCode, onApply }: AiFixModalProps) {

    if (!isOpen) return null;

    return (
        <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-4xl h-[80vh] flex flex-col p-0 gap-0 overflow-hidden">

                {/* Header */}
                <div className="p-6 pb-2">
                    <DialogHeader>
                        <DialogTitle className="flex items-center gap-2 text-xl font-bold bg-gradient-to-r from-red-400 to-orange-500 bg-clip-text text-transparent">
                            <Wrench className="h-5 w-5 text-red-500" />
                            AI Fix Preview
                        </DialogTitle>
                        <DialogDescription>
                            Review the suggested fixes before applying them to your document.
                        </DialogDescription>
                    </DialogHeader>
                </div>

                {/* Diff View Area */}
                <div className="flex-grow flex overflow-hidden border-t border-b border-border/40 bg-secondary/20">
                    {/* Original */}
                    <div className="w-1/2 flex flex-col border-r border-border/40">
                        <div className="bg-red-900/10 border-b border-red-500/10 px-4 py-2 flex items-center justify-between">
                            <span className="text-xs font-bold text-red-400 uppercase tracking-wider">Original (Error)</span>
                        </div>
                        <pre className="flex-grow p-4 text-xs font-mono overflow-auto whitespace-pre bg-transparent text-muted-foreground/60 scrollbar-thin">
                            {originalCode}
                        </pre>
                    </div>

                    {/* Fixed */}
                    <div className="w-1/2 flex flex-col">
                        <div className="bg-green-900/10 border-b border-green-500/10 px-4 py-2 flex items-center justify-between">
                            <span className="text-xs font-bold text-green-400 uppercase tracking-wider">Suggested Fix</span>
                        </div>
                        <pre className="flex-grow p-4 text-xs font-mono overflow-auto whitespace-pre bg-transparent text-green-100/90 scrollbar-thin">
                            {fixedCode}
                        </pre>
                    </div>
                </div>

                {/* Footer */}
                <div className="p-4 bg-background/50 backdrop-blur-sm">
                    <DialogFooter className="gap-2 sm:gap-0">
                        <Button variant="ghost" onClick={onClose}>
                            <X className="mr-2 h-4 w-4" />
                            Discard
                        </Button>
                        <Button onClick={onApply} className="bg-green-600 hover:bg-green-700 text-white">
                            <Check className="mr-2 h-4 w-4" />
                            Apply Fix
                        </Button>
                    </DialogFooter>
                </div>

            </DialogContent>
        </Dialog>
    );
}
