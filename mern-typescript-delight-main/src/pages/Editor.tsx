import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import EditorHeader from "@/components/editor/EditorHeader";
import FileTree from "@/components/editor/FileTree";
import LatexEditor from "@/components/editor/LatexEditor";
import PdfPreview from "@/components/editor/PdfPreview";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ProjectFile {
  id: string;
  name: string;
  content: string;
  file_type: string;
}

interface Project {
  id: string;
  name: string;
}

const DEFAULT_LATEX = `\\documentclass{article}
\\usepackage[utf8]{inputenc}

\\title{My Document}
\\author{Author Name}
\\date{\\today}

\\begin{document}

\\maketitle

\\section{Introduction}
Welcome to your new LaTeX document. Start writing here!

\\section{Getting Started}
You can add sections, subsections, and format your text using LaTeX commands.

\\subsection{Text Formatting}
\\textbf{Bold text} and \\textit{italic text} are easy to create.

\\subsection{Lists}
\\begin{itemize}
  \\item First item
  \\item Second item
  \\item Third item
\\end{itemize}

\\section{Mathematics}
LaTeX excels at typesetting mathematics:

Inline math: $E = mc^2$

Display math:
$$\\int_{0}^{\\infty} e^{-x^2} dx = \\frac{\\sqrt{\\pi}}{2}$$

\\section{Conclusion}
Happy writing!

\\end{document}`;

const Editor = () => {
  const { projectId } = useParams<{ projectId: string }>();
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();

  const [project, setProject] = useState<Project | null>(null);
  const [files, setFiles] = useState<ProjectFile[]>([]);
  const [activeFileId, setActiveFileId] = useState<string | null>(null);
  const [editorContent, setEditorContent] = useState("");
  
  // --- UPDATED STATES FOR COMPILATION ---
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [errors, setErrors] = useState<any[]>([]);
  const [compileTime, setCompileTime] = useState<number | null>(null);
  // --------------------------------------

  const [isCompiling, setIsCompiling] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isNewFileDialogOpen, setIsNewFileDialogOpen] = useState(false);
  const [newFileName, setNewFileName] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Redirect if not authenticated
  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/auth");
    }
  }, [user, authLoading, navigate]);

  // Fetch project and files
  useEffect(() => {
    if (!projectId || !user) return;

    const fetchProject = async () => {
      const { data: projectData, error: projectError } = await supabase
        .from("projects")
        .select("*")
        .eq("id", projectId)
        .maybeSingle();

      if (projectError || !projectData) {
        toast.error("Project not found");
        navigate("/");
        return;
      }

      setProject(projectData);

      const { data: filesData, error: filesError } = await supabase
        .from("project_files")
        .select("*")
        .eq("project_id", projectId)
        .order("created_at", { ascending: true });

      if (filesError) {
        toast.error("Failed to load files");
        return;
      }

      if (filesData && filesData.length > 0) {
        setFiles(filesData);
        setActiveFileId(filesData[0].id);
        setEditorContent(filesData[0].content);
      } else {
        // Create default main.tex file
        const { data: newFile, error: createError } = await supabase
          .from("project_files")
          .insert({
            project_id: projectId,
            name: "main.tex",
            content: DEFAULT_LATEX,
            file_type: "tex",
          })
          .select()
          .single();

        if (!createError && newFile) {
          setFiles([newFile]);
          setActiveFileId(newFile.id);
          setEditorContent(newFile.content);
        }
      }
    };

    fetchProject();
  }, [projectId, user, navigate]);

  // Auto-save content
  const saveContent = useCallback(async () => {
    if (!activeFileId || isSaving) return;
    
    setIsSaving(true);
    const { error } = await supabase
      .from("project_files")
      .update({ content: editorContent })
      .eq("id", activeFileId);

    if (error) {
      console.error("Failed to save:", error);
    }
    setIsSaving(false);
  }, [activeFileId, editorContent, isSaving]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeFileId && editorContent) {
        saveContent();
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [editorContent, activeFileId, saveContent]);

  const handleFileSelect = async (fileId: string) => {
    // Save current file first
    if (activeFileId) {
      await saveContent();
    }

    const file = files.find((f) => f.id === fileId);
    if (file) {
      setActiveFileId(fileId);
      setEditorContent(file.content);
    }
  };

  const handleCreateFile = async () => {
    if (!newFileName.trim() || !projectId) return;

    const fileName = newFileName.endsWith(".tex") ? newFileName : `${newFileName}.tex`;

    const { data: newFile, error } = await supabase
      .from("project_files")
      .insert({
        project_id: projectId,
        name: fileName,
        content: "",
        file_type: "tex",
      })
      .select()
      .single();

    if (error) {
      toast.error("Failed to create file");
      return;
    }

    if (newFile) {
      setFiles([...files, newFile]);
      setActiveFileId(newFile.id);
      setEditorContent("");
      toast.success("File created");
    }

    setNewFileName("");
    setIsNewFileDialogOpen(false);
  };

  const handleDeleteFile = async (fileId: string) => {
    if (files.length <= 1) {
      toast.error("Cannot delete the last file");
      return;
    }

    const { error } = await supabase
      .from("project_files")
      .delete()
      .eq("id", fileId);

    if (error) {
      toast.error("Failed to delete file");
      return;
    }

    const newFiles = files.filter((f) => f.id !== fileId);
    setFiles(newFiles);

    if (activeFileId === fileId) {
      setActiveFileId(newFiles[0]?.id || null);
      setEditorContent(newFiles[0]?.content || "");
    }

    toast.success("File deleted");
  };

  // --- UPDATED COMPILATION LOGIC ---
  const handleCompile = async () => {
    if (!editorContent.trim()) {
      toast.error("No content to compile");
      return;
    }

    setIsCompiling(true);
    setErrors([]);
    const start = Date.now();

    try {
      // 1. Call your existing Backend (transferred from source)
      const res = await fetch('http://localhost:3000/compile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: editorContent })
      });

      const data = await res.json();
      const duration = Date.now() - start;
      setCompileTime(data.compile_time_ms || duration);

      if (data.status === 'finished' && data.pdf) {
        // 2. Decode Base64 PDF to Blob URL
        const binary = atob(data.pdf);
        const array = new Uint8Array(binary.length);
        for (let i = 0; i < binary.length; i++) array[i] = binary.charCodeAt(i);
        const blob = new Blob([array], { type: 'application/pdf' });

        const url = URL.createObjectURL(blob);
        setPdfUrl(url);
        // toast.success(`Document compiled (${duration}ms)`); -------------> compiled pop up
      } else {
        // 3. Handle Errors
        setErrors(data.errors || []);
        toast.error("Compilation failed. Check errors.");
      }

    } catch (e: any) {
      console.error("Compilation error:", e);
      setErrors([{ message: 'Failed to connect to Compiler Service' }]);
      toast.error("Failed to connect to compiler service");
    } finally {
      setIsCompiling(false);
    }
  };
  // ---------------------------------

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    // CHANGE 1: 'min-h-screen' -> 'h-screen' and added 'overflow-hidden'
    <div className="h-screen w-full overflow-hidden bg-background flex flex-col">
      <EditorHeader
        projectName={project?.name || "Untitled"}
        isCompiling={isCompiling}
        onCompile={handleCompile}
        onMenuToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        pdfUrl={pdfUrl}
      />

      {/* Main Layout Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${
            isSidebarOpen ? "w-56" : "w-0"
          } border-r border-border/60 bg-sidebar transition-all duration-200 overflow-hidden flex-shrink-0 flex flex-col`}
        >
          <FileTree
            files={files}
            activeFileId={activeFileId}
            onFileSelect={handleFileSelect}
            onCreateFile={() => setIsNewFileDialogOpen(true)}
            onDeleteFile={handleDeleteFile}
          />
        </aside>

        {/* Editor and Preview Split */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left: Code Editor */}
          <div className="flex-1 border-r border-border/60 relative flex flex-col min-w-0">
            <LatexEditor 
              value={editorContent} 
              onChange={setEditorContent} 
              errors={errors}
            />
            
            {/* Error Overlay */}
            {errors.length > 0 && (
               <div className="absolute bottom-4 left-4 right-4 max-h-32 overflow-y-auto rounded-lg border border-red-500/20 bg-background/95 backdrop-blur shadow-xl p-3 z-10 custom-scrollbar">
                 <div className="text-xs font-bold text-red-500 mb-2 sticky top-0 bg-background/95 pb-1">
                   {errors.length} Compilation Errors
                 </div>
                 <div className="space-y-1">
                   {errors.map((err, i) => (
                     <div key={i} className="text-xs font-mono text-red-400">
                       <span className="font-bold">L{err.line || '?'}:</span> {err.message}
                     </div>
                   ))}
                 </div>
               </div>
            )}
          </div>

          {/* Right: PDF Preview */}
          <div className="flex-1 flex flex-col min-w-0">
            <PdfPreview 
              pdfUrl={pdfUrl} 
              isCompiling={isCompiling} 
            />
          </div>
        </div>
      </div>

      {/* Dialogs remain the same... */}
      <Dialog open={isNewFileDialogOpen} onOpenChange={setIsNewFileDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New File</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="filename.tex"
            value={newFileName}
            onChange={(e) => setNewFileName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreateFile()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsNewFileDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateFile}>Create</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Editor;