"use client";

import { useMemo, useState } from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { VOIVODESHIPS, type VoivodeshipId } from "@/domain/poi/voivodeships";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSelect: (id: VoivodeshipId) => void;
};

export function VoivodeshipSelectDialog({ open, onOpenChange, onSelect }: Props) {
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    const n = q.trim().toLowerCase();
    if (!n) return [...VOIVODESHIPS];
    return VOIVODESHIPS.filter(
      (v) =>
        v.nameEn.toLowerCase().includes(n) ||
        v.namePl.toLowerCase().includes(n) ||
        v.id.toLowerCase().includes(n),
    );
  }, [q]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md gap-0 p-0 sm:max-w-lg">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle>Select voivodeship</DialogTitle>
          <DialogDescription>
            Geolocation was unavailable or outside Poland. Pick a region to load
            mock places.
          </DialogDescription>
        </DialogHeader>
        <div className="px-6 pb-3">
          <Input
            placeholder="Search by Polish or English name…"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <ScrollArea className="max-h-72 px-6 pb-6">
          <ul className="flex flex-col gap-1 pr-3">
            {rows.map((v) => (
              <li key={v.id}>
                <Button
                  variant="ghost"
                  className="h-auto w-full justify-start py-2 text-left"
                  onClick={() => {
                    onSelect(v.id);
                    onOpenChange(false);
                    setQ("");
                  }}
                >
                  <span className="font-medium">{v.nameEn}</span>
                  <span className="ml-2 text-muted-foreground">({v.namePl})</span>
                </Button>
              </li>
            ))}
          </ul>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
