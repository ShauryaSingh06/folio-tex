import { ChevronDown, Play, Download, Share2, Menu, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner"; // Assuming you use sonner for notifications

interface EditorHeaderProps {
  projectName: string;
  isCompiling: boolean;
  onCompile: () => void;
  onMenuToggle: () => void;
  pdfUrl: string | null; // <--- ADDED: Access to the PDF blob
}

const EditorHeader = ({ 
  projectName, 
  isCompiling, 
  onCompile, 
  onMenuToggle,
  pdfUrl 
}: EditorHeaderProps) => {
  const { signOut, user } = useAuth();

  const handleDownload = () => {
    if (!pdfUrl) {
      toast.error("Please compile the document first.");
      return;
    }

    try {
      // Create a temporary link element to trigger the download
      const link = document.createElement('a');
      link.href = pdfUrl;
      
      // Create a safe filename from project name
      const safeName = projectName.trim().replace(/[^a-z0-9]/gi, '_').toLowerCase() || 'document';
      link.download = `${safeName}.pdf`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("Download started");
    } catch (error) {
      console.error("Download failed:", error);
      toast.error("Failed to download PDF");
    }
  };

  return (
    <header className="h-14 border-b border-border/60 bg-background/95 backdrop-blur-sm flex items-center justify-between px-4 sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <button onClick={onMenuToggle} className="lg:hidden p-2 hover:bg-muted/60 rounded-lg transition-colors">
          <Menu className="h-5 w-5" />
        </button>
        <a href="/" className="flex items-center gap-2">
          <span className="text-lg font-semibold tracking-tight text-foreground">FolioTex</span>
        </a>
        <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-muted/40 rounded-lg">
          <span className="text-sm font-medium text-foreground truncate max-w-[200px]">{projectName}</span>
          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Button
          onClick={onCompile}
          disabled={isCompiling}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium h-9 px-4 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md gap-2"
        >
          <Play className="h-4 w-4" />
          {isCompiling ? "Compiling..." : "Recompile"}
        </Button>
        
        <Button 
          variant="outline" 
          size="icon" 
          className="h-9 w-9 rounded-lg border-border/60"
          onClick={handleDownload}
          disabled={!pdfUrl || isCompiling} // Disable if no PDF exists
          title="Download PDF"
        >
          <Download className="h-4 w-4" />
        </Button>
        
        <Button variant="outline" size="icon" className="h-9 w-9 rounded-lg border-border/60">
          <Share2 className="h-4 w-4" />
        </Button>

        {user && (
          <div className="flex items-center gap-2 ml-2 pl-2 border-l border-border/60">
            <span className="text-xs text-muted-foreground hidden md:inline">{user.email}</span>
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={signOut}
              className="h-9 w-9 rounded-lg hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>
    </header>
  );
};

export default EditorHeader;