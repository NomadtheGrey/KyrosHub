// KyrosHub on Cloudflare Workers.
//
// The hub is a static link page, so the Worker mostly serves the built
// client as static assets (wrangler.toml [assets]). Two things live in
// the Worker itself:
//
// - GET /api/links — the app cards, read at load time by the hub page.
//   They live in KV (key "cards") as one JSON document: a list of
//   { name, description, url, icon }. If KV has nothing yet, the page
//   gets the cards that shipped in the code below, so the hub works
//   before anyone has ever saved from the admin popup.
// - POST /api/links — saving from the admin popup. The Worker checks
//   the secret word against the ADMIN_SECRET Worker secret before
//   writing KV.
//
// No database, no login, no username/password — the secret word is the
// only lock, by Adam's call.

interface Env {
  ASSETS: Fetcher;
  LINKS: KVNamespace;
  ADMIN_SECRET?: string;
}

interface Card {
  name: string;
  description: string;
  url: string;
  icon: string;
}

// The cards as they shipped: the four apps the hub launched with.
// The MindMap one already points at its live Cloudflare address;
// the other three still point at their old Replit addresses, which
// 404 since Replit shut those deployments down. KyrosCloud is dropped
// (Adam, 2026-11-30) and KyrosAI / KyrosRealmweaver move when he gets
// to them — the admin popup is how their cards get repointed.
const DEFAULT_CARDS: Card[] = [
  {
    name: "KyrosCloud",
    description:
      "Unify your cloud storage in one place. Access Dropbox, Google Drive, and more from a single, streamlined interface.",
    url: "https://kyroscloud.replit.app",
    icon: "cloud",
  },
  {
    name: "KyrosAI",
    description:
      "AI assistance for everyone. Multiple agents collaborate to deliver smarter, more comprehensive results.",
    url: "https://kyrosai.replit.app",
    icon: "brain",
  },
  {
    name: "KyrosMindmap",
    description:
      "Create mind maps with AI-powered suggestions. Perfect for lateral thinking, brainstorming, and organizing ideas.",
    url: "https://kyrosmindmap.nomadthegrey71.workers.dev",
    icon: "git-branch",
  },
  {
    name: "KyrosRealmweaver",
    description:
      "Generate ASCII-style maps for terrain, dungeons, and subterranean environments. Bring your worlds to life.",
    url: "https://kyrosrealmweaver.replit.app",
    icon: "map",
  },
];

const ALLOWED_ICONS = new Set([
  "book", "bot", "brain", "calendar", "cloud", "code", "code-2",
  "compass", "cpu", "database", "folder", "gamepad-2", "git-branch",
  "globe", "heart", "image", "layers", "lightbulb", "link", "map",
  "map-pin", "message-square", "music", "rocket", "settings",
  "sparkles", "star", "video", "wrench", "zap",
]);

function json(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

// Clean one card from an admin save. Unknown icons fall back to "link"
// instead of failing the whole save; anything else wrong comes back as
// a plain-words reason — it goes back to the popup so the person saving
// can see exactly which card and field is wrong, instead of a generic
// "missing a title or a https url" that also fired for a too-long
// description (the first live bug report, 2026-11-30).
function cleanCard(raw: unknown): { card: Card } | { error: string } {
  if (!raw || typeof raw !== "object") return { error: "not a card" };
  const c = raw as Record<string, unknown>;
  const name = typeof c.name === "string" ? c.name.trim() : "";
  const url = typeof c.url === "string" ? c.url.trim() : "";
  const description =
    typeof c.description === "string" ? c.description.trim() : "";
  const icon = typeof c.icon === "string" ? c.icon.trim() : "";
  if (name.length < 1) return { error: "title is empty" };
  if (name.length > 80)
    return { error: `title is too long (${name.length} characters, max 80)` };
  if (!url.startsWith("https://"))
    return { error: "url has to start with https://" };
  if (url.length > 500)
    return { error: `url is too long (${url.length} characters, max 500)` };
  if (description.length > 300)
    return {
      error: `description is too long (${description.length} characters, max 300)`,
    };
  return {
    card: {
      name,
      description,
      url,
      icon: ALLOWED_ICONS.has(icon) ? icon : "link",
    },
  };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/links" && request.method === "GET") {
      const stored = await env.LINKS.get("cards", "json");
      if (Array.isArray(stored) && stored.length > 0) {
        const cards = stored
          .map(cleanCard)
          .filter((r): r is { card: Card } => "card" in r)
          .map((r) => r.card);
        if (cards.length > 0) return json({ cards });
      }
      return json({ cards: DEFAULT_CARDS });
    }

    if (url.pathname === "/api/links" && request.method === "POST") {      if (!env.ADMIN_SECRET) {
        return json({ error: "admin not configured" }, 503);
      }
      let body: unknown;
      try {
        body = await request.json();
      } catch {
        return json({ error: "bad json" }, 400);
      }
      const b = body as Record<string, unknown>;
      if (b.secret !== env.ADMIN_SECRET) {
        return json({ error: "wrong secret word" }, 401);
      }
      if (!Array.isArray(b.cards) || b.cards.length < 1 || b.cards.length > 12) {
        return json({ error: "need 1 to 12 cards" }, 400);
      }
      const cleaned = b.cards.map(cleanCard);
      const bad = cleaned.findIndex((r) => "error" in r);
      if (bad !== -1) {
        return json(
          {
            error: `card ${bad + 1}: ${(cleaned[bad] as { error: string }).error}`,
          },
          400,
        );
      }
      const cards = cleaned.map((r) => (r as { card: Card }).card);
      await env.LINKS.put("cards", JSON.stringify(cards));
      return json({ ok: true, cards });
    }

    return env.ASSETS.fetch(request);
  },
};
