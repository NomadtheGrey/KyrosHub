import { Heart, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Footer() {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="max-w-6xl mx-auto px-4 py-6 sm:py-8">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <span>Kyros Ecosystem</span>
            <span className="text-border">|</span>
            <span>Built with care</span>
          </div>

          <div className="flex items-center gap-1 sm:gap-2 flex-wrap justify-center">
            <Button
              variant="ghost"
              size="sm"
              className="gap-2"
              data-testid="button-credits"
            >
              <Info className="h-4 w-4" />
              <span>Credits</span>
            </Button>

            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              data-testid="button-donate-footer"
            >
              <Heart className="h-4 w-4" />
              <span>Support</span>
            </Button>
          </div>
        </div>
      </div>
    </footer>
  );
}
