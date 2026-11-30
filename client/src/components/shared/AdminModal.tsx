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

const ICONS = [
  "book", "bot", "brain", "calendar", "cloud", "code", "code-2",
  "compass", "cpu", "database", "folder", "gamepad-2", "git-branch",
  "globe", "heart", "image", "layers", "lightbulb", "link", "map",
  "map-pin", "message-square", "music", "rocket", "settings",
  "sparkles", "star", "video", "wrench", "zap",
];

export interface AdminCard {
  name: string;
  description: string;
  url: string;
  icon: string;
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
        if (data && Array.isArray(data.cards)) setCards(data.cards);
        setUnlocked(true);
      })
      .catch(() => setStatus("Could not load the current cards."));
  }

  function save() {
    // Same checks as the Worker, up front, so a bad card is named
    // here instead of coming back as a bare 400. The Worker still
    // checks too — this is just the fast, specific version.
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
      body: JSON.stringify({ secret, cards }),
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
                    { name: "", url: "https://", description: "", icon: "link" },
                  ]);
                }}
              >
                Add a card
              </Button>
              <Button onClick={save}>Save</Button>
            </div>
          </div>
        )}

        {status && <p className="text-sm text-muted-foreground">{status}</p>}
      </DialogContent>
    </Dialog>
  );
}
