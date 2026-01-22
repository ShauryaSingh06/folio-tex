import { FileText, Folder, Plus, Trash2, ChevronRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface ProjectFile {
  id: string;
  name: string;
  file_type: string;
}

interface FileTreeProps {
  files: ProjectFile[];
  activeFileId: string | null;
  onFileSelect: (fileId: string) => void;
  onCreateFile: () => void;
  onDeleteFile: (fileId: string) => void;
}

const FileTree = ({ files, activeFileId, onFileSelect, onCreateFile, onDeleteFile }: FileTreeProps) => {
  const [isExpanded, setIsExpanded] = useState(true);

  const getFileIcon = (fileType: string) => {
    return <FileText className="h-4 w-4" />;
  };

  return (
    <div className="w-full">
      <div className="flex items-center justify-between px-3 py-2 border-b border-border/40">
        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Files</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-6 w-6 hover:bg-muted/60"
          onClick={onCreateFile}
        >
          <Plus className="h-3.5 w-3.5" />
        </Button>
      </div>

      <div className="py-2">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-2 px-3 py-1.5 w-full text-left hover:bg-muted/40 transition-colors"
        >
          {isExpanded ? (
            <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
          )}
          <Folder className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium text-foreground">Project</span>
        </button>

        {isExpanded && (
          <div className="ml-4 pl-2 border-l border-border/40">
            {files.map((file) => (
              <div
                key={file.id}
                className={`group flex items-center justify-between px-3 py-1.5 cursor-pointer transition-colors ${
                  activeFileId === file.id
                    ? "bg-primary/10 text-primary"
                    : "hover:bg-muted/40"
                }`}
                onClick={() => onFileSelect(file.id)}
              >
                <div className="flex items-center gap-2">
                  {getFileIcon(file.file_type)}
                  <span className="text-sm">{file.name}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeleteFile(file.id);
                  }}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:text-destructive transition-all"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            {files.length === 0 && (
              <p className="text-xs text-muted-foreground px-3 py-2">No files yet</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default FileTree;