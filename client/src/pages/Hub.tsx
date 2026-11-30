import { Cloud, Brain, GitBranch, Map, Code2, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppCard } from "@/components/shared/AppCard";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Footer } from "@/components/shared/Footer";

const apps = [
  {
    name: "KyrosCloud",
    description:
      "Unify your cloud storage in one place. Access Dropbox, Google Drive, and more from a single, streamlined interface.",
    url: "https://kyroscloud.replit.app",
    icon: <Cloud className="h-6 w-6 sm:h-7 sm:w-7" />,
    gradient: "bg-gradient-to-br from-sky-500 to-blue-600",
  },
  {
    name: "KyrosAI",
    description:
      "AI assistance for everyone. Multiple agents collaborate to deliver smarter, more comprehensive results.",
    url: "https://kyrosai.replit.app",
    icon: <Brain className="h-6 w-6 sm:h-7 sm:w-7" />,
    gradient: "bg-gradient-to-br from-violet-500 to-purple-600",
  },
  {
    name: "KyrosMindmap",
    description:
      "Create mind maps with AI-powered suggestions. Perfect for lateral thinking, brainstorming, and organizing ideas.",
    url: "https://kyrosmindmap.nomadthegrey71.workers.dev",
    icon: <GitBranch className="h-6 w-6 sm:h-7 sm:w-7" />,
    gradient: "bg-gradient-to-br from-emerald-500 to-teal-600",
  },
  {
    name: "KyrosRealmweaver",
    description:
      "Generate ASCII-style maps for terrain, dungeons, and subterranean environments. Bring your worlds to life.",
    url: "https://kyrosrealmweaver.replit.app",
    icon: <Map className="h-6 w-6 sm:h-7 sm:w-7" />,
    gradient: "bg-gradient-to-br from-amber-500 to-orange-600",
  },
];

export default function Hub() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-blue-400 flex items-center justify-center shadow-sm">
              <span className="text-primary-foreground font-bold text-lg">K</span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight">KyrosHub</h1>
          </div>

          <div className="flex items-center gap-1 sm:gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="hidden sm:flex"
              data-testid="button-dev-tools-header"
            >
              <Code2 className="h-5 w-5" />
              <span className="sr-only">Dev Tools</span>
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              data-testid="button-donate-header"
            >
              <Heart className="h-4 w-4" />
              <span className="hidden sm:inline">Support</span>
            </Button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="py-12 sm:py-16 md:py-24">
          <div className="max-w-6xl mx-auto px-4">
            <div className="text-center mb-10 sm:mb-12 md:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-3 sm:mb-4">
                Welcome to the Kyros Ecosystem
              </h2>
              <p className="text-muted-foreground text-base sm:text-lg max-w-2xl mx-auto">
                Your gateway to a suite of powerful tools. Choose an application below to get started.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
              {apps.map((app) => (
                <AppCard
                  key={app.name}
                  name={app.name}
                  description={app.description}
                  url={app.url}
                  icon={app.icon}
                  gradient={app.gradient}
                />
              ))}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
