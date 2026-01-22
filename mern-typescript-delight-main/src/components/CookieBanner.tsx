import { Button } from "@/components/ui/button";
import { useState } from "react";

const CookieBanner = () => {
  const [isVisible, setIsVisible] = useState(true);

  if (!isVisible) return null;

  return (
    <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:max-w-lg bg-card border border-border/60 rounded-2xl p-5 shadow-lg backdrop-blur-sm">
      <p className="text-sm text-muted-foreground leading-relaxed mb-4">
        We use essential cookies to improve your experience.{" "}
        <a href="#" className="text-primary hover:underline">Learn more</a>
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={() => setIsVisible(false)}
          className="text-sm text-muted-foreground hover:text-foreground transition-colors duration-200"
        >
          Essential only
        </button>
        <Button
          onClick={() => setIsVisible(false)}
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-medium h-9 px-5 rounded-lg shadow-sm transition-all duration-200 hover:shadow-md"
        >
          Accept all
        </Button>
      </div>
    </div>
  );
};

export default CookieBanner;