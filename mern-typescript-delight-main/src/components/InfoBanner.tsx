import { X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState } from "react";

const InfoBanner = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="bg-info-background/50 border border-info/20 rounded-xl p-4 flex items-center justify-between gap-6">
      <p className="text-sm text-foreground/80 leading-relaxed">
        Why do Fortune 500 companies trust Overleaf for collaboration?{" "}
        <span className="text-muted-foreground">Get in touch to learn more.</span>
      </p>
      <div className="flex items-center gap-3 flex-shrink-0">
        <Button
          variant="outline"
          size="sm"
          className="border-border/60 text-foreground hover:bg-muted/60 rounded-lg h-8 px-4 font-normal"
        >
          Contact sales
        </Button>
        <button
          onClick={() => setIsVisible(false)}
          className="text-muted-foreground hover:text-foreground transition-colors duration-200 p-1"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export default InfoBanner;