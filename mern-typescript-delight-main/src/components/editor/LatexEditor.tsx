import React, { useRef, useEffect, useState } from "react";
import Editor, { Monaco } from "@monaco-editor/react";
import { Sparkles, Wrench } from "lucide-react";
import { toast } from "sonner";
import AiAssistModal from "./AiAssistModal";
import AiFixModal from "./AiFixModal";

interface LatexEditorProps {
  value: string;
  onChange: (value: string) => void;
  errors?: any[]; // Array of { line: number, message: string }
}

const LatexEditor = ({ value, onChange, errors = [] }: LatexEditorProps) => {
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);

  // AI State
  const [isAiOpen, setIsAiOpen] = useState(false);
  const [isFixModalOpen, setIsFixModalOpen] = useState(false);
  const [fixedCode, setFixedCode] = useState('');
  const [isFixing, setIsFixing] = useState(false);

  const handleEditorDidMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  // Sync errors to editor squiggles
  useEffect(() => {
    const model = editorRef.current?.getModel();
    if (!monacoRef.current || !editorRef.current || !model) return;

    // Clear previous markers first
    monacoRef.current.editor.setModelMarkers(model, "owner", []);

    if (errors.length > 0) {
      const markers = errors.map((err) => {
        return {
          startLineNumber: err.line || 1,
          startColumn: 1,
          endLineNumber: err.line || 1,
          endColumn: 1000,
          message: err.message,
          severity: monacoRef.current!.MarkerSeverity.Error,
        };
      });

      monacoRef.current.editor.setModelMarkers(model, "owner", markers);
    }
  }, [errors]);

  // AI Handlers
  const handleAiFix = async () => {
    const currentCode = editorRef.current?.getValue();
    if (!currentCode || errors.length === 0) return;

    const errorLog = errors.map(e => `Line ${e.line}: ${e.message}`).join('\n');

    setIsFixing(true);
    try {
      const res = await fetch('http://localhost:3002/fix-latex', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: currentCode, errorLog }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setFixedCode(data.fixedCode);
      setIsFixModalOpen(true);
    } catch (err) {
      console.error("Fix failed", err);
      toast.error("Failed to generate a fix.");
    } finally {
      setIsFixing(false);
    }
  };

  const applyFix = () => {
    if (editorRef.current) {
      onChange(fixedCode); // Use parent onChange to update state
      setIsFixModalOpen(false);
      toast.success("Fix applied!");
    }
  };

  const handleAiInsert = (text: string) => {
    const editor = editorRef.current;
    if (!editor) return;

    const position = editor.getPosition();
    const selection = editor.getSelection();

    // Execute an edit operation to insert text
    editor.executeEdits('ai-insert', [{
      range: new monacoRef.current!.Range(
        position?.lineNumber || 1,
        position?.column || 1,
        position?.lineNumber || 1,
        position?.column || 1
      ),
      text: text,
      forceMoveMarkers: true
    }]);

    // Trigger onChange to safe content
    onChange(editor.getValue());
    editor.focus();
    toast.success("Inserted generated LaTeX");
  };

  return (
    <div className="h-full w-full flex flex-col relative">

      {/* AI Toolbar */}
      <div className="h-10 bg-muted/40 border-b border-border/60 flex items-center px-4 justify-between shrink-0">
        <span className="text-xs text-muted-foreground font-mono">main.tex</span>
        <div className="flex items-center gap-2">
          {errors.length > 0 && (
            <button
              onClick={handleAiFix}
              disabled={isFixing}
              className="text-xs flex items-center gap-1.5 bg-red-500/10 text-red-500 px-3 py-1 rounded-md hover:bg-red-500/20 transition-colors border border-red-500/20 animate-pulse font-medium"
            >
              <Wrench size={12} />
              {isFixing ? 'Fixing...' : 'Fix with AI'}
            </button>
          )}
          <button
            onClick={() => setIsAiOpen(true)}
            className="text-xs flex items-center gap-1.5 bg-purple-500/10 text-purple-500 px-3 py-1 rounded-md hover:bg-purple-500/20 transition-colors border border-purple-500/20 font-medium"
          >
            <Sparkles size={12} />
            AI Assist
          </button>
        </div>
      </div>

      <div className="flex-grow overflow-hidden relative">
        <Editor
          height="100%"
          defaultLanguage="latex"
          value={value}
          onChange={(val) => onChange(val || "")}
          onMount={handleEditorDidMount}
          theme="vs-light"
          options={{
            minimap: { enabled: false },
            fontSize: 14,
            fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
            lineNumbers: "on",
            wordWrap: "on",
            scrollBeyondLastLine: false,
            automaticLayout: true,
            tabSize: 2,
            padding: { top: 16, bottom: 16 },
            renderLineHighlight: "line",
            cursorBlinking: "smooth",
            smoothScrolling: true,
          }}
        />
      </div>

      <AiAssistModal
        isOpen={isAiOpen}
        onClose={() => setIsAiOpen(false)}
        onInsert={handleAiInsert}
      />

      <AiFixModal
        isOpen={isFixModalOpen}
        onClose={() => setIsFixModalOpen(false)}
        originalCode={value}
        fixedCode={fixedCode}
        onApply={applyFix}
      />
    </div>
  );
};

export default LatexEditor;