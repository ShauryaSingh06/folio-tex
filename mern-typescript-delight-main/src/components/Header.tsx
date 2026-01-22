import { ChevronDown } from "lucide-react";

const Header = () => {
  return (
    <header className="h-16 border-b border-border/60 bg-background/80 backdrop-blur-sm flex items-center justify-between px-8 sticky top-0 z-50">
      <div className="flex items-center gap-3">
        <span className="text-xl font-semibold tracking-tight text-foreground">FolioTex</span>
        <span className="text-[11px] text-muted-foreground font-medium uppercase tracking-wider">Tommorrow's Latex</span>
      </div>
      
      <nav className="flex items-center gap-8">
        <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200">
          Product
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </button>
        <button className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground transition-colors duration-200">
          Solutions
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </button>
        <button className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200">
          Templates
        </button>
        <button className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200">
          Pricing
        </button>
      </nav>
    </header>
  );
};

export default Header;