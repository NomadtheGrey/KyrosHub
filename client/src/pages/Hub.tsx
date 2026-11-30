import { useEffect, useState } from "react";
import {
  Book, Bot, Brain, Calendar, Cloud, Code, Code2, Compass, Cpu,
  Database, Folder, Gamepad2, GitBranch, Globe, Heart, Image, Layers,
  Lightbulb, Link, Map, MapPin, MessageSquare, Music, Rocket, Settings,
  Sparkles, Star, Video, Wrench, Zap,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AppCard } from "@/components/shared/AppCard";
import { AdminModal } from "@/components/shared/AdminModal";
import { ThemeToggle } from "@/components/shared/ThemeToggle";
import { Footer } from "@/components/shared/Footer";

// Icon names the admin page can pick from. The Worker keeps the same
// list and falls back to "link" for anything it does not know.
const ICONS: Record<string, LucideIcon> = {
  book: Book, bot: Bot, brain: Brain, calendar: Calendar, cloud: Cloud,
  code: Code, "code-2": Code2, compass: Compass, cpu: Cpu,
  database: Database, folder: Folder, "gamepad-2": Gamepad2,
  "git-branch": GitBranch, globe: Globe, heart: Heart, image: Image,
  layers: Layers, lightbulb: Lightbulb, link: Link, map: Map,
  "map-pin": MapPin, "message-square": MessageSquare, music: Music,
  rocket: Rocket, settings: Settings, sparkles: Sparkles, star: Star,
  video: Video, wrench: Wrench, zap: Zap,
};

// Colors stay in code by position (Adam, 2026-11-30): making color
// editable would mean color schemes/theming, which we are not doing.
const GRADIENTS = [
  "bg-gradient-to-br from-sky-500 to-blue-600",
  "bg-gradient-to-br from-violet-500 to-purple-600",
  "bg-gradient-to-br from-emerald-500 to-teal-600",
  "bg-gradient-to-br from-amber-500 to-orange-600",
];

interface AppLink {
  name: string;
  description: string;
  url: string;
  icon: string;
  group: string;
}

// What the page shows if /api/links has nothing saved yet (or the
// fetch fails): the four cards the hub launched with.
const DEFAULT_APPS: AppLink[] = [
  {
    name: "KyrosCloud",
    description:
      "Unify your cloud storage in one place. Access Dropbox, Google Drive, and more from a single, streamlined interface.",
    url: "https://kyroscloud.replit.app",
    icon: "cloud",
    group: "General",
  },
  {
    name: "KyrosAI",
    description:
      "AI assistance for everyone. Multiple agents collaborate to deliver smarter, more comprehensive results.",
    url: "https://kyrosai.replit.app",
    icon: "brain",
    group: "General",
  },
  {
    name: "KyrosMindmap",
    description:
      "Create mind maps with AI-powered suggestions. Perfect for lateral thinking, brainstorming, and organizing ideas.",
    url: "https://kyrosmindmap.nomadthegrey71.workers.dev",
    icon: "git-branch",
    group: "General",
  },
  {
    name: "KyrosRealmweaver",
    description:
      "Generate ASCII-style maps for terrain, dungeons, and subterranean environments. Bring your worlds to life.",
    url: "https://kyrosrealmweaver.replit.app",
    icon: "map",
    group: "General",
  },
];

export default function Hub() {
  const [apps, setApps] = useState<AppLink[]>(DEFAULT_APPS);
  const [groups, setGroups] = useState<string[]>(["General"]);
  const [adminOpen, setAdminOpen] = useState(false);

  const loadLinks = () => {
    fetch("/api/links")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.cards) && data.cards.length > 0) {
          // Old docs have no groups: every card is "General".
          const cards: AppLink[] = data.cards.map((c: AppLink) => ({
            ...c,
            group:
              typeof c.group === "string" && c.group.trim()
                ? c.group.trim()
                : "General",
          }));
          setApps(cards);
          if (Array.isArray(data.groups) && data.groups.length > 0) {
            setGroups(
              data.groups.filter(
                (g: unknown) => typeof g === "string" && g.trim(),
              ),
            );
          } else {
            setGroups(["General"]);
          }
        }
      })
      .catch(() => {
        // Offline or an old deployment: keep the built-in cards.
      });
  };

  useEffect(loadLinks, []);

  // Sections in group-list order, "General" last; a group renders a
  // heading only when it actually has cards.
  const orderedGroups = [
    ...groups.filter((g) => g !== "General"),
    ...(groups.includes("General") ? ["General"] : []),
  ];
  const sections = orderedGroups
    .map((group) => ({
      group,
      cards: apps.filter((a) => a.group === group),
    }))
    .filter((s) => s.cards.length > 0);
  // Cards left over from a group no longer in the list land in General.
  const stray = apps.filter((a) => !orderedGroups.includes(a.group));
  if (stray.length > 0) {
    const general = sections.find((s) => s.group === "General");
    if (general) general.cards.push(...stray);
    else sections.push({ group: "General", cards: stray });
  }
  let colorAt = 0;

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setAdminOpen(true)}
            className="flex items-center gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
            data-testid="button-admin"
            title="Admin"
          >
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-primary to-blue-400 flex items-center justify-center shadow-sm">
              <span className="text-primary-foreground font-bold text-lg">K</span>
            </div>
            <h1 className="text-xl font-semibold tracking-tight">KyrosHub</h1>
          </button>

          <AdminModal
            open={adminOpen}
            onOpenChange={setAdminOpen}
            onSaved={loadLinks}
          />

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

            {sections.map((section) => (
              <div key={section.group} className="mb-10 sm:mb-12 last:mb-0">
                <h3 className="text-xl sm:text-2xl font-semibold mb-4 sm:mb-6">
                  {section.group}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                  {section.cards.map((app) => {
                    const Icon = ICONS[app.icon] ?? Link;
                    const gradient = GRADIENTS[colorAt++ % GRADIENTS.length];
                    return (
                      <AppCard
                        key={app.name}
                        name={app.name}
                        description={app.description}
                        url={app.url}
                        icon={<Icon className="h-6 w-6 sm:h-7 sm:w-7" />}
                        gradient={gradient}
                      />
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
