import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

// The admin popup, opened by clicking the KyrosHub logo in the header.
// Step one asks for the secret word; step two is the card form. The
// word is checked by the Worker when saving — a wrong word fails the
// save with a plain message, it never locks anything out.
//
// Two tabs once unlocked: "Cards" edits the cards (each card has a
// Group dropdown — that is how a card moves between groups), and
// "Groups" manages the group list itself: add, rename inline, delete.
// Deleting a group moves its cards to "General", which always exists
// and can neither be renamed nor deleted. No drag-and-drop anywhere:
// dropdowns work the same on a phone and on a PC (Adam, 2026-11-30).

const ICONS = [
  "book", "bot", "brain", "calendar", "cloud", "code", "code-2",
  "compass", "cpu", "database", "folder", "gamepad-2", "git-branch",
  "globe", "heart", "image", "layers", "lightbulb", "link", "map",
  "map-pin", "message-square", "music", "rocket", "settings",
  "sparkles", "star", "video", "wrench", "zap",
];

const GENERAL = "General";
const MAX_GROUP_NAME = 40;

export interface AdminCard {
  name: string;
  description: string;
  url: string;
  icon: string;
  group: string;
}

interface AdminModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSaved: () => void;
}

export function AdminModal({ open, onOpenChange, onSaved }: AdminModalProps) {
  const [secret, setSecret] = useState("");
  const [unlocked, setUnlocked] = useState(false);
  const [cards, setCards] = useState<AdminCard[]>([]);
  const [groups, setGroups] = useState<string[]>([GENERAL]);
  const [tab, setTab] = useState<"cards" | "groups">("cards");
  const [newGroup, setNewGroup] = useState("");
  const [status, setStatus] = useState("");

  function unlock() {
    if (!secret.trim()) {
      setStatus("Enter the secret word first.");
      return;
    }
    setStatus("");
    fetch("/api/links")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data && Array.isArray(data.cards)) {
          setCards(
            data.cards.map((c: AdminCard) => ({
              ...c,
              group:
                typeof c.group === "string" && c.group.trim()
                  ? c.group.trim()
                  : GENERAL,
            })),
          );
          if (Array.isArray(data.groups) && data.groups.length > 0) {
            setGroups(
              data.groups.filter(
                (g: unknown) => typeof g === "string" && g.trim(),
              ),
            );
          } else {
            setGroups([GENERAL]);
          }
        }
        setUnlocked(true);
      })
      .catch(() => setStatus("Could not load the current cards."));
  }

  function save() {
    // Same checks as the Worker, up front, so a bad card or group is
    // named here instead of coming back as a bare 400. The Worker
    // still checks too — this is just the fast, specific version.
    for (let i = 0; i < groups.length; i++) {
      const name = groups[i].trim();
      if (!name) {
        setStatus(`Group ${i + 1}: add a name.`);
        return;
      }
      if (name.length > MAX_GROUP_NAME) {
        setStatus(
          `Group ${i + 1}: name is too long (max ${MAX_GROUP_NAME} characters).`,
        );
        return;
      }
    }
    if (new Set(groups.map((g) => g.trim())).size !== groups.length) {
      setStatus("Two groups have the same name.");
      return;
    }
    for (let i = 0; i < cards.length; i++) {
      const c = cards[i];
      if (!c.name.trim()) {
        setStatus(`Card ${i + 1}: add a title.`);
        return;
      }
      if (c.name.trim().length > 80) {
        setStatus(`Card ${i + 1}: title is too long (max 80 characters).`);
        return;
      }
      if (!c.url.trim().startsWith("https://")) {
        setStatus(`Card ${i + 1}: the URL has to start with https://`);
        return;
      }
      // No cap on description length, by Adam's call — a too-long one
      // shows that way on the page and he'll trim it then.
    }
    setStatus("Saving…");
    fetch("/api/links", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ secret, groups, cards }),
    })
      .then((r) =>
        r.json().then((j) => ({ ok: r.ok, error: j.error as string | undefined }))
      )
      .then((res) => {
        if (res.ok) {
          setStatus("Saved. The hub shows the new cards now.");
          onSaved();
        } else {
          setStatus(`Could not save: ${res.error ?? "unknown error"}`);
        }
      })
      .catch(() => setStatus("Could not reach the server."));
  }

  function updateCard(i: number, field: keyof AdminCard, value: string) {
    setCards((prev) =>
      prev.map((c, j) => (j === i ? { ...c, [field]: value } : c))
    );
  }

  function addGroup() {
    const name = newGroup.trim();
    if (!name) {
      setStatus("Type a name for the new group first.");
      return;
    }
    if (name.length > MAX_GROUP_NAME) {
      setStatus(`Group name is too long (max ${MAX_GROUP_NAME} characters).`);
      return;
    }
    if (groups.includes(name)) {
      setStatus(`There is already a group named ${name}.`);
      return;
    }
    // New groups go before "General", which is always last.
    setGroups((prev) => [...prev.filter((g) => g !== GENERAL), name, GENERAL]);
    setNewGroup("");
    setStatus("");
  }

  function renameGroup(i: number, name: string) {
    const old = groups[i];
    setGroups((prev) => prev.map((g, j) => (j === i ? name : g)));
    // The cards follow the rename, so nothing is left pointing at
    // the old name.
    if (old !== name) {
      setCards((prev) =>
        prev.map((c) => (c.group === old ? { ...c, group: name } : c)),
      );
    }
  }

  function deleteGroup(i: number) {
    const name = groups[i];
    if (name === GENERAL) return;
    setGroups((prev) => prev.filter((_, j) => j !== i));
    setCards((prev) =>
      prev.map((c) => (c.group === name ? { ...c, group: GENERAL } : c)),
    );
    setStatus(`Group ${name} deleted — its cards moved to ${GENERAL}.`);
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>KyrosHub — Admin</DialogTitle>
          <DialogDescription>
            Edit the cards on the hub page. Saving updates the live site
            right away — no rebuild.
          </DialogDescription>
        </DialogHeader>

        {!unlocked ? (
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="admin-secret">Secret word</Label>
              <Input
                id="admin-secret"
                type="password"
                value={secret}
                onChange={(e) => setSecret(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") unlock();
                }}
                placeholder="Secret word"
              />
            </div>
            <Button onClick={unlock}>Unlock</Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex gap-2">
              <Button
                variant={tab === "cards" ? "default" : "outline"}
                size="sm"
                onClick={() => setTab("cards")}
              >
                Cards
              </Button>
              <Button
                variant={tab === "groups" ? "default" : "outline"}
                size="sm"
                onClick={() => setTab("groups")}
              >
                Groups
              </Button>
            </div>

            {tab === "cards" ? (
              <div className="space-y-6">
                {cards.map((card, i) => (
                  <div key={i} className="space-y-3 border-b border-border pb-4">
                    <p className="text-sm font-medium text-muted-foreground">
                      Card {i + 1}
                    </p>
                    <div className="space-y-2">
                      <Label>Title</Label>
                      <Input
                        value={card.name}
                        onChange={(e) => updateCard(i, "name", e.target.value)}
                      />
                      <p className="text-xs text-muted-foreground">
                        {card.name.length} / 80 characters
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label>URL</Label>
                      <Input
                        value={card.url}
                        onChange={(e) => updateCard(i, "url", e.target.value)}
                        placeholder="https://…"
                      />
                      <p className="text-xs text-muted-foreground">
                        {card.url.length} / 500 characters
                      </p>
                    </div>
                    <div className="space-y-2">
                      <Label>Description</Label>
                      <Input
                        value={card.description}
                        onChange={(e) =>
                          updateCard(i, "description", e.target.value)
                        }
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Icon</Label>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={card.icon}
                        onChange={(e) => updateCard(i, "icon", e.target.value)}
                      >
                        {ICONS.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div className="space-y-2">
                      <Label>Group</Label>
                      <select
                        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                        value={card.group}
                        onChange={(e) => updateCard(i, "group", e.target.value)}
                      >
                        {groups.map((name) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (cards.length <= 1) {
                          setStatus("The hub needs at least one card.");
                          return;
                        }
                        setCards((prev) => prev.filter((_, j) => j !== i));
                      }}
                    >
                      Remove this card
                    </Button>
                  </div>
                ))}
                <div className="flex gap-2 flex-wrap">
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (cards.length >= 12) {
                        setStatus("Twelve cards max.");
                        return;
                      }
                      setCards((prev) => [
                        ...prev,
                        {
                          name: "",
                          url: "https://",
                          description: "",
                          icon: "link",
                          group: GENERAL,
                        },
                      ]);
                    }}
                  >
                    Add a card
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-6">
                {groups.map((group, i) => (
                  <div
                    key={i}
                    className="space-y-2 border-b border-border pb-4"
                  >
                    {group === GENERAL ? (
                      <p className="text-sm font-medium">
                        {GENERAL}{" "}
                        <span className="text-muted-foreground font-normal">
                          — always exists, holds ungrouped cards
                        </span>
                      </p>
                    ) : (
                      <>
                        <Label>Group name</Label>
                        <Input
                          value={group}
                          onChange={(e) => renameGroup(i, e.target.value)}
                        />
                        <p className="text-xs text-muted-foreground">
                          {group.length} / {MAX_GROUP_NAME} characters
                        </p>
                      </>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {cards.filter((c) => c.group === group).length} card
                      {cards.filter((c) => c.group === group).length === 1
                        ? ""
                        : "s"}
                    </p>
                    {group !== GENERAL && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteGroup(i)}
                      >
                        Delete this group
                      </Button>
                    )}
                  </div>
                ))}
                <div className="space-y-2">
                  <Label htmlFor="new-group">New group</Label>
                  <Input
                    id="new-group"
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") addGroup();
                    }}
                    placeholder="Group name"
                  />
                  <Button variant="outline" onClick={addGroup}>
                    Add group
                  </Button>
                </div>
              </div>
            )}

            <div className="flex gap-2 flex-wrap">
              <Button onClick={save}>Save</Button>
            </div>
          </div>
        )}

        {status && <p className="text-sm text-muted-foreground">{status}</p>}
      </DialogContent>
    </Dialog>
  );
}
