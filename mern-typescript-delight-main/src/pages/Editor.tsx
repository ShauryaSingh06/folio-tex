import { useState, useEffect, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { toast } from "sonner";
import EditorHeader from "@/components/editor/EditorHeader";
import FileTree from "@/components/editor/FileTree";
import LatexEditor from "@/components/editor/LatexEditor";
import HtmlPreview from "@/components/editor/HtmlPreview";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface ProjectFile {
  id: string;
  name: string;
  content: string;
  fileType: string;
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
  const [previewContent, setPreviewContent] = useState<string | null>(null);
  const [errors, setErrors] = useState<any[]>([]);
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

    const fetchProjectData = async () => {
      try {
        const { data: projectData } = await api.get(`/projects/${projectId}`);
        setProject(projectData);

        const { data: filesData } = await api.get(`/files/${projectId}`);

        if (filesData && filesData.length > 0) {
          setFiles(filesData);
          setActiveFileId(filesData[0].id);
          setEditorContent(filesData[0].content);
        } else {
          // Create default main.tex file
          const { data: newFile } = await api.post('/files', {
            projectId,
            name: "main.tex",
            content: DEFAULT_LATEX,
            fileType: "tex"
          });

          if (newFile) {
            setFiles([newFile]);
            setActiveFileId(newFile.id);
            setEditorContent(newFile.content);
          }
        }
      } catch (error) {
        console.error("Failed to load project:", error);
        toast.error("Project not found or failed to load");
        navigate("/");
      }
    };

    fetchProjectData();
  }, [projectId, user, navigate]);

  // Auto-save content
  const saveContent = useCallback(async () => {
    if (!activeFileId || isSaving) return;

    setIsSaving(true);
    try {
      await api.put(`/files/${activeFileId}`, { content: editorContent });
    } catch (error) {
      console.error("Failed to save:", error);
    }
    setIsSaving(false);
  }, [activeFileId, editorContent, isSaving]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (activeFileId && editorContent) {
        saveContent();
      }
    }, 2000); // Increased debounce to 2s to reduce calls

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

    try {
      const { data: newFile } = await api.post('/files', {
        projectId,
        name: fileName,
        content: "",
        fileType: "tex",
      });

      if (newFile) {
        setFiles([...files, newFile]);
        setActiveFileId(newFile.id);
        setEditorContent("");
        toast.success("File created");
      }
    } catch (error) {
      toast.error("Failed to create file");
    }

    setNewFileName("");
    setIsNewFileDialogOpen(false);
  };

  const handleDeleteFile = async (fileId: string) => {
    if (files.length <= 1) {
      toast.error("Cannot delete the last file");
      return;
    }

    try {
      await api.delete(`/files/${fileId}`);
      const newFiles = files.filter((f) => f.id !== fileId);
      setFiles(newFiles);

      if (activeFileId === fileId) {
        setActiveFileId(newFiles[0]?.id || null);
        setEditorContent(newFiles[0]?.content || "");
      }
      toast.success("File deleted");
    } catch (error) {
      toast.error("Failed to delete file");
    }
  };

  // --- UPDATED COMPILATION LOGIC ---
  const handleCompile = async () => {
    if (!editorContent.trim()) {
      toast.error("No content to compile");
      return;
    }

    setIsCompiling(true);
    setErrors([]);

    try {
      const { data } = await api.post('/compile', { latexContent: editorContent });

      if (data.html) {
        setPreviewContent(data.html);
      } else {
        toast.error("Compilation failed.");
      }

    } catch (e: any) {
      console.error("Compilation error:", e);
      setErrors([{ message: 'Failed to compile or connect to service' }]);
      toast.error("Failed to compile");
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
        downloadUrl={null} // Removed pdfUrl support for now
      />

      {/* Main Layout Area */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className={`${isSidebarOpen ? "w-56" : "w-0"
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

          {/* Right: PDF Preview (Now HTML Preview) */}
          <div className="flex-1 flex flex-col min-w-0">
            <HtmlPreview
              content={previewContent}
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