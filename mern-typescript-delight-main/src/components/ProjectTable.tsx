import { Search, Copy, Download, Share2, Trash2, Link2, ChevronDown } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { useState } from "react";

interface Project {
  id: string;
  title: string;
  owner: string;
  ownerType: "user" | "shared" | "you";
  lastModified: string;
  modifiedBy?: string;
}

const mockProjects: Project[] = [
  { id: "1", title: "Analyst", owner: "Neeru Nagra", ownerType: "user", lastModified: "3 days ago", modifiedBy: "Neeru Nagra" },
  { id: "2", title: "Resume", owner: "", ownerType: "shared", lastModified: "4 days ago" },
  { id: "3", title: "SDE", owner: "Neeru Nagra", ownerType: "user", lastModified: "4 days ago", modifiedBy: "Neeru Nagra" },
  { id: "4", title: "product + consult", owner: "Neeru Nagra", ownerType: "user", lastModified: "4 days ago", modifiedBy: "Neeru Nagra" },
  { id: "5", title: "Internship All resumes", owner: "You", ownerType: "you", lastModified: "4 days ago", modifiedBy: "You" },
  { id: "6", title: "resume", owner: "", ownerType: "shared", lastModified: "6 days ago" },
  { id: "7", title: "lab 2", owner: "You", ownerType: "you", lastModified: "2 months ago", modifiedBy: "You" },
  { id: "8", title: "res_template", owner: "SIDDHANT SHEKHAR", ownerType: "user", lastModified: "6 months ago", modifiedBy: "Shantanu" },
];

const ProjectTable = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProjects, setSelectedProjects] = useState<string[]>([]);

  const filteredProjects = mockProjects.filter((project) =>
    project.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleProject = (id: string) => {
    setSelectedProjects((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    if (selectedProjects.length === filteredProjects.length) {
      setSelectedProjects([]);
    } else {
      setSelectedProjects(filteredProjects.map((p) => p.id));
    }
  };

  return (
    <div className="flex-1 p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold text-foreground tracking-tight">All projects</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            Free plan
          </span>
          <Button className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium px-5 h-9 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md">
            Upgrade
          </Button>
        </div>
      </div>

      <div className="relative mb-6">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search projects..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-11 bg-background border-border/60 h-11 rounded-xl focus:ring-2 focus:ring-primary/20 transition-all duration-200"
        />
      </div>

      <div className="border border-border/60 rounded-xl overflow-hidden bg-card">
        <table className="w-full">
          <thead>
            <tr className="border-b border-border/60">
              <th className="w-14 p-4 text-left">
                <Checkbox
                  checked={selectedProjects.length === filteredProjects.length && filteredProjects.length > 0}
                  onCheckedChange={toggleAll}
                  className="rounded"
                />
              </th>
              <th className="p-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider">Title</th>
              <th className="p-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider w-40">Owner</th>
              <th className="p-4 text-left text-xs font-medium text-muted-foreground uppercase tracking-wider w-56">
                <button className="flex items-center gap-1.5 hover:text-foreground transition-colors duration-200">
                  Last modified
                  <ChevronDown className="h-3 w-3" />
                </button>
              </th>
              <th className="p-4 text-right text-xs font-medium text-muted-foreground uppercase tracking-wider w-36">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProjects.map((project, index) => (
              <tr
                key={project.id}
                className={`group transition-colors duration-150 hover:bg-muted/30 ${
                  index !== filteredProjects.length - 1 ? "border-b border-border/40" : ""
                }`}
              >
                <td className="p-4">
                  <Checkbox
                    checked={selectedProjects.includes(project.id)}
                    onCheckedChange={() => toggleProject(project.id)}
                    className="rounded"
                  />
                </td>
                <td className="p-4">
                  <span className="text-sm font-medium text-foreground">{project.title}</span>
                </td>
                <td className="p-4">
                  {project.ownerType === "shared" ? (
                    <Link2 className="h-4 w-4 text-muted-foreground" />
                  ) : (
                    <span className="text-sm text-muted-foreground">{project.owner}</span>
                  )}
                </td>
                <td className="p-4">
                  <span className="text-sm text-muted-foreground">
                    {project.lastModified}
                    {project.modifiedBy && (
                      <span className="text-muted-foreground/60"> · {project.modifiedBy}</span>
                    )}
                  </span>
                </td>
                <td className="p-4">
                  <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <button className="text-muted-foreground hover:text-foreground transition-colors duration-150 p-2 rounded-lg hover:bg-muted/50">
                      <Copy className="h-4 w-4" />
                    </button>
                    <button className="text-muted-foreground hover:text-foreground transition-colors duration-150 p-2 rounded-lg hover:bg-muted/50">
                      <Download className="h-4 w-4" />
                    </button>
                    <button className="text-muted-foreground hover:text-foreground transition-colors duration-150 p-2 rounded-lg hover:bg-muted/50">
                      <Share2 className="h-4 w-4" />
                    </button>
                    <button className="text-muted-foreground hover:text-destructive transition-colors duration-150 p-2 rounded-lg hover:bg-destructive/10">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ProjectTable;