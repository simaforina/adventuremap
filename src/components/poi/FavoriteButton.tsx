"use client";

import { useCallback, useEffect, useState } from "react";
import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function storageKey(poiId: string): string {
  return `anon:${poiId}`;
}

function readFavorite(poiId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    return localStorage.getItem(storageKey(poiId)) === "1";
  } catch {
    return false;
  }
}

function writeFavorite(poiId: string, value: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (value) localStorage.setItem(storageKey(poiId), "1");
    else localStorage.removeItem(storageKey(poiId));
  } catch {
    /* ignore */
  }
}

type Props = {
  poiId: string;
  className?: string;
};

export function FavoriteButton({ poiId, className }: Props) {
  const [active, setActive] = useState(false);

  useEffect(() => {
    setActive(readFavorite(poiId));
  }, [poiId]);

  const toggle = useCallback(() => {
    setActive((prev) => {
      const next = !prev;
      writeFavorite(poiId, next);
      return next;
    });
  }, [poiId]);

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      className={cn("shrink-0", className)}
      onClick={toggle}
      aria-pressed={active}
      aria-label={active ? "Remove favorite" : "Add favorite"}
    >
      <Heart
        className={cn("h-4 w-4", active ? "fill-primary text-primary" : "text-muted-foreground")}
      />
    </Button>
  );
}
