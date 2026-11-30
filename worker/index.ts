// KyrosHub on Cloudflare Workers.
//
// The hub is a static link page, so the Worker mostly serves the built
// client as static assets (wrangler.toml [assets]). Two things live in
// the Worker itself:
//
// - GET /api/links — the app cards, read at load time by the hub page.
//   They live in KV (key "cards") as one JSON document:
//   { groups: ["Kyros", "Games", "General"], cards: [...] }, where each
//   card carries a `group` naming one of the groups. An old doc — a
//   plain card array, or { cards } with no groups — still reads fine:
//   every card is treated as "General". If KV has nothing yet, the page
//   gets the cards that shipped in the code below, so the hub works
//   before anyone has ever saved from the admin popup.
// - POST /api/links — saving from the admin popup. The Worker checks
//   the secret word against the ADMIN_SECRET Worker secret before
//   writing KV. Group names are 1–40 characters; "General" always
//   exists and is kept last in the list.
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
  group: string;
}

const GENERAL = "General";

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
// "missing a title or a https url" (the first live bug report,
// 2026-11-30). There is deliberately NO cap on description length:
// Adam's call 2026-11-30 — if the text is too long it'll show that way
// on the page and he'll want to change it then.
function cleanCard(raw: unknown): { card: Card } | { error: string } {
  if (!raw || typeof raw !== "object") return { error: "not a card" };
  const c = raw as Record<string, unknown>;
  const name = typeof c.name === "string" ? c.name.trim() : "";
  const url = typeof c.url === "string" ? c.url.trim() : "";
  const description =
    typeof c.description === "string" ? c.description.trim() : "";
  const icon = typeof c.icon === "string" ? c.icon.trim() : "";
  // A card's group is just a label: missing or blank becomes
  // "General". Whether it names a listed group is checked by the
  // caller, which coerces anything unknown to "General" too.
  const group = typeof c.group === "string" ? c.group.trim() : "";
  if (name.length < 1) return { error: "title is empty" };
  if (name.length > 80)
    return { error: `title is too long (${name.length} characters, max 80)` };
  if (!url.startsWith("https://"))
    return { error: "url has to start with https://" };
  if (url.length > 500)
    return { error: `url is too long (${url.length} characters, max 500)` };
  return {
    card: {
      name,
      description,
      url,
      icon: ALLOWED_ICONS.has(icon) ? icon : "link",
      group: group || GENERAL,
    },
  };
}

// Clean a groups list from an admin save. "General" always exists and
// is kept last; anything else is kept in the order given, duplicates
// dropped.
function cleanGroups(raw: unknown): { groups: string[] } | { error: string } {
  if (!Array.isArray(raw)) return { groups: [GENERAL] };
  const seen = new Set<string>();
  const groups: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const name = typeof raw[i] === "string" ? raw[i].trim() : "";
    if (name.length < 1) return { error: `group ${i + 1}: name is empty` };
    if (name.length > 40)
      return {
        error: `group ${i + 1}: name is too long (${name.length} characters, max 40)`,
      };
    if (name === GENERAL || seen.has(name)) continue;
    seen.add(name);
    groups.push(name);
  }
  groups.push(GENERAL);
  return { groups };
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === "/api/links" && request.method === "GET") {
      const stored = await env.LINKS.get("cards", "json");
      // Old docs are a plain card array, or { cards } with no groups.
      // Either way every card reads as "General", like before.
      const rawCards = Array.isArray(stored)
        ? stored
        : stored && typeof stored === "object" && Array.isArray(
            (stored as Record<string, unknown>).cards,
          )
          ? ((stored as Record<string, unknown>).cards as unknown[])
          : null;
      const rawGroups =
        stored && typeof stored === "object" && !Array.isArray(stored)
          ? (stored as Record<string, unknown>).groups
          : undefined;
      if (rawCards !== null && rawCards.length > 0) {
        const cleanedGroups = cleanGroups(rawGroups);
        const groups =
          "groups" in cleanedGroups ? cleanedGroups.groups : [GENERAL];
        const groupSet = new Set(groups);
        const cards = rawCards
          .map(cleanCard)
          .filter((r): r is { card: Card } => "card" in r)
          .map((r) => ({
            ...r.card,
            group: groupSet.has(r.card.group) ? r.card.group : GENERAL,
          }));
        if (cards.length > 0) return json({ groups, cards });
      }
      return json({ groups: [GENERAL], cards: DEFAULT_CARDS });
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
      const cleanedGroups = cleanGroups(b.groups);
      if ("error" in cleanedGroups) {
        return json({ error: cleanedGroups.error }, 400);
      }
      const groups = cleanedGroups.groups;
      const groupSet = new Set(groups);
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
      const cards = cleaned.map((r) => {
        const card = (r as { card: Card }).card;
        return {
          ...card,
          group: groupSet.has(card.group) ? card.group : GENERAL,
        };
      });
      await env.LINKS.put("cards", JSON.stringify({ groups, cards }));
      return json({ ok: true, groups, cards });
    }

    return env.ASSETS.fetch(request);
  },
};
