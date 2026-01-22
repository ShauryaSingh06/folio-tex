import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { toast } from "sonner";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Search, FileText, Trash2, ChevronDown, Plus } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface Project {
  id: string;
  name: string;
  created_at: string;
  updated_at: string;
}

const Index = () => {
  const navigate = useNavigate();
  const { user, loading: authLoading } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSection, setActiveSection] = useState("all");
  const [isNewProjectDialogOpen, setIsNewProjectDialogOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [isCreating, setIsCreating] = useState(false);

  useEffect(() => {
    if (!authLoading && user) {
      fetchProjects();
    }
  }, [user, authLoading]);

  const fetchProjects = async () => {
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("updated_at", { ascending: false });

    if (error) {
      toast.error("Failed to load projects");
      return;
    }

    setProjects(data || []);
  };

  const handleCreateProject = async () => {
    if (!newProjectName.trim() || !user) return;

    setIsCreating(true);

    const { data: project, error } = await supabase
      .from("projects")
      .insert({
        name: newProjectName,
        user_id: user.id,
      })
      .select()
      .single();

    if (error) {
      toast.error("Failed to create project");
      setIsCreating(false);
      return;
    }

    if (project) {
      toast.success("Project created!");
      navigate(`/editor/${project.id}`);
    }

    setIsCreating(false);
    setIsNewProjectDialogOpen(false);
    setNewProjectName("");
  };

  const handleDeleteProject = async (projectId: string, e: React.MouseEvent) => {
    e.stopPropagation();

    const { error } = await supabase.from("projects").delete().eq("id", projectId);

    if (error) {
      toast.error("Failed to delete project");
      return;
    }

    setProjects(projects.filter((p) => p.id !== projectId));
    toast.success("Project deleted");
  };

  const filteredProjects = projects.filter((project) =>
    project.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Show login prompt if not authenticated
  if (!authLoading && !user) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-semibold text-foreground mb-4">Welcome to Overleaf</h2>
            <p className="text-muted-foreground mb-6">Sign in to create and manage your LaTeX projects</p>
            <Button
              onClick={() => navigate("/auth")}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-8 h-11 rounded-xl"
            >
              Sign In / Sign Up
            </Button>
          </div>
        </div>
      </div>
    );
  }

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Header />
      <div className="flex flex-1">
        <Sidebar
          activeSection={activeSection}
          onSectionChange={setActiveSection}
          onNewProject={() => setIsNewProjectDialogOpen(true)}
        />
        <main className="flex-1 p-8">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-2xl font-semibold text-foreground tracking-tight">All projects</h1>
            <Button
              onClick={() => setIsNewProjectDialogOpen(true)}
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-5 h-9 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md gap-2"
            >
              <Plus className="h-4 w-4" />
              New Project
            </Button>
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search projects..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 bg-background border-border/60 h-11 rounded-xl"
            />
          </div>

          <div className="border border-border/60 rounded-xl overflow-hidden bg-card">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border/60">
                  <th className="p-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">
                    Title
                  </th>
                  <th className="p-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider w-56">
                    <button className="flex items-center gap-1.5 hover:text-foreground transition-colors">
                      Last modified
                      <ChevronDown className="h-3 w-3" />
                    </button>
                  </th>
                  <th className="p-4 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider w-24">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="p-8 text-center text-muted-foreground">
                      {projects.length === 0 ? "No projects yet. Create your first project!" : "No matching projects found."}
                    </td>
                  </tr>
                ) : (
                  filteredProjects.map((project, index) => (
                    <tr
                      key={project.id}
                      onClick={() => navigate(`/editor/${project.id}`)}
                      className={`group cursor-pointer transition-colors hover:bg-muted/30 ${
                        index !== filteredProjects.length - 1 ? "border-b border-border/40" : ""
                      }`}
                    >
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <FileText className="h-5 w-5 text-primary" />
                          <span className="text-sm font-medium text-foreground">{project.name}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <span className="text-sm text-muted-foreground">
                          {formatDistanceToNow(new Date(project.updated_at), { addSuffix: true })}
                        </span>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center justify-end">
                          <button
                            onClick={(e) => handleDeleteProject(project.id, e)}
                            className="opacity-0 group-hover:opacity-100 p-2 rounded-lg hover:bg-destructive/10 hover:text-destructive transition-all"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>

      {/* New Project Dialog */}
      <Dialog open={isNewProjectDialogOpen} onOpenChange={setIsNewProjectDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create New Project</DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Project name"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleCreateProject()}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsNewProjectDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateProject} disabled={isCreating}>
              {isCreating ? "Creating..." : "Create Project"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Index;