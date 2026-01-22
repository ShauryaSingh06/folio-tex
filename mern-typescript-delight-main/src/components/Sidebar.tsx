import { Plus, HelpCircle, User, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";

interface SidebarProps {
  activeSection: string;
  onSectionChange: (section: string) => void;
  onNewProject?: () => void;
}

const navItems = [
  { id: "all", label: "All projects" },
  { id: "your", label: "Your projects" },
  { id: "archived", label: "Archived projects" },
  { id: "trashed", label: "Trashed projects" },
];

const Sidebar = ({ activeSection, onSectionChange, onNewProject }: SidebarProps) => {
  const { signOut, user } = useAuth();

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col min-h-[calc(100vh-4rem)]">
      <div className="p-5">
        <Button 
          onClick={onNewProject}
          className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-medium h-10 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md"
        >
          New project
        </Button>
      </div>

      <nav className="flex-1 px-3">
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.id}>
              <button
                onClick={() => onSectionChange(item.id)}
                className={`w-full text-left px-3 py-2.5 text-sm rounded-lg transition-all duration-200 ${
                  activeSection === item.id
                    ? "bg-sidebar-active text-sidebar-active-foreground font-medium"
                    : "text-sidebar-foreground hover:bg-muted/60 hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-10 px-1">
          <h3 className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest mb-3">
            Tags
          </h3>
          <button className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200 py-1">
            <Plus className="h-4 w-4" />
            New tag
          </button>
        </div>
      </nav>

      {user && (
        <div className="p-5 border-t border-sidebar-border">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="h-4 w-4 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs text-foreground truncate">{user.email}</p>
            </div>
          </div>
          <Button
            variant="outline"
            className="w-full border-border/60 text-foreground hover:bg-muted/60 h-9 rounded-lg font-normal gap-2"
            onClick={signOut}
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      )}

      <div className="px-5 py-4 border-t border-sidebar-border flex items-center gap-4">
        <button className="text-muted-foreground hover:text-foreground transition-colors duration-200">
          <HelpCircle className="h-4.5 w-4.5" />
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;