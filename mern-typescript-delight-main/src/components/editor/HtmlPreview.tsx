import React, { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';

interface HtmlPreviewProps {
    content: string | null;
    isCompiling: boolean;
}

const HtmlPreview = ({ content, isCompiling }: HtmlPreviewProps) => {
    const iframeRef = useRef<HTMLIFrameElement>(null);

    useEffect(() => {
        if (iframeRef.current && content) {
            const doc = iframeRef.current.contentDocument;
            if (doc) {
                doc.open();
                doc.write(`
          <!DOCTYPE html>
          <html>
            <head>
              <style>
                body { 
                  font-family: 'Times New Roman', Times, serif; 
                  padding: 40px; 
                  line-height: 1.6;
                  color: #000;
                  background: #fff;
                }
                h1, h2, h3 { color: #000; }
                /* Add basic LaTeX-like styling */
                .math { font-style: italic; }
              </style>
            </head>
            <body>
              ${content}
            </body>
          </html>
        `);
                doc.close();
            }
        }
    }, [content]);

    if (isCompiling) {
        return (
            <div className="h-full flex items-center justify-center bg-muted/20">
                <div className="flex flex-col items-center gap-3 animate-pulse">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    <p className="text-sm text-muted-foreground font-medium tracking-wide">Compiling document...</p>
                </div>
            </div>
        );
    }

    if (!content) {
        return (
            <div className="h-full flex items-center justify-center bg-muted/20">
                <div className="text-center opacity-60">
                    <p className="text-sm font-medium text-foreground">No preview available</p>
                    <p className="text-xs text-muted-foreground mt-1">Click "Recompile" to generate the preview</p>
                </div>
            </div>
        );
    }

    return (
        <div className="h-full bg-gray-100/50 flex flex-col">
            <div className="flex-1 overflow-hidden p-4 flex justify-center">
                <div className="bg-white shadow-xl w-full max-w-[21cm] h-full overflow-hidden">
                    <iframe
                        ref={iframeRef}
                        className="w-full h-full border-0"
                        title="Preview"
                    />
                </div>
            </div>
        </div>
    );
};

export default HtmlPreview;
