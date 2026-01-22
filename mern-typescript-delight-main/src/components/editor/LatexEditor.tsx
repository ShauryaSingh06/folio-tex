import React, { useRef, useEffect } from "react";
import Editor, { Monaco } from "@monaco-editor/react";

interface LatexEditorProps {
  value: string;
  onChange: (value: string) => void;
  errors?: any[]; // Array of { line: number, message: string }
}

const LatexEditor = ({ value, onChange, errors = [] }: LatexEditorProps) => {
  const editorRef = useRef<any>(null);
  const monacoRef = useRef<Monaco | null>(null);

  const handleEditorDidMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
    // We are NOT defining the custom 'aesthetic-dark' theme here
    // to respect the request to keep the original React 'vs-light' styling.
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
          endColumn: 1000, // Highlight full line width
          message: err.message,
          severity: monacoRef.current!.MarkerSeverity.Error,
        };
      });

      monacoRef.current.editor.setModelMarkers(model, "owner", markers);
    }
  }, [errors]);

  return (
    <div className="h-full w-full">
      <Editor
        height="100%"
        defaultLanguage="latex"
        value={value}
        onChange={(val) => onChange(val || "")}
        onMount={handleEditorDidMount}
        // Keeping the original React theme as requested
        theme="vs-light" 
        options={{
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: "'JetBrains Mono', 'Fira Code', monospace",
          lineNumbers: "on",
          wordWrap: "on", // Kept from original React config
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
  );
};

export default LatexEditor;