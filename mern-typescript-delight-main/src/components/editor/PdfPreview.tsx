import React, { useState } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import { FileText, Loader2, ZoomIn, ZoomOut, Download } from 'lucide-react';

// Configure the worker for React (using CDN to avoid build config issues)
// Ensure the version matches the installed 'react-pdf' version
pdfjs.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;

interface PdfPreviewProps {
  pdfUrl: string | null;
  isCompiling: boolean;
}

const PdfPreview = ({ pdfUrl, isCompiling }: PdfPreviewProps) => {
  const [zoom, setZoom] = useState(1.0);
  const [numPages, setNumPages] = useState<number | null>(null);

  const onDocumentLoadSuccess = ({ numPages }: { numPages: number }) => {
    setNumPages(numPages);
  };

  const handleDownload = () => {
    if (pdfUrl) {
      const a = document.createElement('a');
      a.href = pdfUrl;
      a.download = 'document.pdf';
      a.click();
    }
  };

  // 1. Loading / Compiling State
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

  // 2. Empty State (No PDF yet)
  if (!pdfUrl) {
    return (
      <div className="h-full flex items-center justify-center bg-muted/20">
        <div className="flex flex-col items-center gap-3 text-center px-8 opacity-60">
          <FileText className="h-12 w-12 text-muted-foreground" />
          <div>
            <p className="text-sm font-medium text-foreground">No preview available</p>
            <p className="text-xs text-muted-foreground mt-1">Click "Recompile" to generate the preview</p>
          </div>
        </div>
      </div>
    );
  }

  // 3. Success State (PDF Rendering)
  return (
    <div className="h-full bg-gray-100/50 relative group overflow-hidden flex flex-col">
      
      {/* Scrollable Document Area */}
      <div className="flex-1 overflow-auto flex justify-center p-8 custom-scrollbar">
        <Document
          file={pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={
            <div className="flex items-center justify-center h-40">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          }
          className="flex flex-col gap-4"
        >
          {/* We map pages if you want multi-page, or just show page 1 for preview */}
          <Page
            pageNumber={1}
            scale={zoom}
            renderTextLayer={false}
            renderAnnotationLayer={false}
            className="shadow-xl shadow-black/10 rounded-sm overflow-hidden bg-white"
          />
        </Document>
      </div>

      {/* Floating Toolbar */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1 p-1.5 rounded-full bg-zinc-900/90 backdrop-blur-md border border-white/10 shadow-2xl transition-all duration-300 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100">
        <button 
          onClick={() => setZoom(z => Math.max(0.5, z - 0.1))} 
          className="p-2 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors focus:outline-none"
          title="Zoom Out"
        >
          <ZoomOut className="w-4 h-4" />
        </button>
        
        <span className="text-xs font-mono w-12 text-center text-zinc-300 select-none">
          {Math.round(zoom * 100)}%
        </span>
        
        <button 
          onClick={() => setZoom(z => Math.min(2.0, z + 0.1))} 
          className="p-2 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors focus:outline-none"
          title="Zoom In"
        >
          <ZoomIn className="w-4 h-4" />
        </button>
        
        <div className="w-px h-4 bg-white/10 mx-1"></div>
        
        <button 
          onClick={handleDownload} 
          className="p-2 hover:bg-white/10 rounded-full text-zinc-400 hover:text-white transition-colors focus:outline-none"
          title="Download PDF"
        >
          <Download className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default PdfPreview;