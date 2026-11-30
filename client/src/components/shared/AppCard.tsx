import { Card } from "@/components/ui/card";
import { ExternalLink } from "lucide-react";

interface AppCardProps {
  name: string;
  description: string;
  url: string;
  icon: React.ReactNode;
  gradient: string;
}

export function AppCard({ name, description, url, icon, gradient }: AppCardProps) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="block group focus:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 rounded-lg"
      data-testid={`link-app-${name.toLowerCase().replace(/\s+/g, "-")}`}
    >
      <Card className="relative overflow-visible h-full transition-all duration-300 group-hover:scale-[1.02] group-hover:border-primary/30">
        <div className="p-5 sm:p-6 flex flex-col h-full">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div
              className={`w-12 h-12 sm:w-14 sm:h-14 rounded-lg flex items-center justify-center ${gradient} text-white shadow-md transition-transform duration-300 group-hover:scale-110`}
            >
              {icon}
            </div>
            <ExternalLink className="h-4 w-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity duration-200" />
          </div>

          <h3 className="text-lg sm:text-xl font-semibold mb-2 group-hover:text-primary transition-colors duration-200">
            {name}
          </h3>

          <p className="text-muted-foreground text-sm leading-relaxed flex-grow">
            {description}
          </p>

          <div className="mt-4 pt-4 border-t border-border">
            <span className="text-xs text-muted-foreground font-mono truncate block">
              {url.replace("https://", "")}
            </span>
          </div>
        </div>
      </Card>
    </a>
  );
}
