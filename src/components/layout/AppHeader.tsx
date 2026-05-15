"use client";

import { useCallback } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Props = {
  voivodeshipLabel: string;
  filterQuery: string;
  onFilterQueryChange: (value: string) => void;
  onSearch: () => Promise<void>;
  aiBusy: boolean;
  aiExplanation: string | null;
  onClearAi: () => void;
};

export function AppHeader({
  voivodeshipLabel,
  filterQuery,
  onFilterQueryChange,
  onSearch,
  aiBusy,
  aiExplanation,
  onClearAi,
}: Props) {
  const submit = useCallback(async () => {
    if (!filterQuery.trim()) return;
    await onSearch();
  }, [onSearch, filterQuery]);

  const onChange = (v: string) => {
    onFilterQueryChange(v);
  };

  return (
    <div className="flex w-full flex-col gap-2 rounded-2xl border border-border/60 bg-background/90 px-4 py-3 shadow-md backdrop-blur-md">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-base font-semibold text-foreground">
            Weekend Escape Poland
          </p>
          <p className="text-xs text-muted-foreground">Region: {voivodeshipLabel}</p>
        </div>
        <div className="flex w-full max-w-md gap-2 sm:w-auto">
          <Input
            placeholder="Try: wellness today, medieval weekend, or lake…"
            value={filterQuery}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") void submit();
            }}
            disabled={aiBusy}
            className="bg-background/80"
            aria-label="Filter places and events"
          />
          <Button type="button" size="sm" onClick={() => void submit()} disabled={aiBusy}>
            {aiBusy ? "…" : "Search"}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClearAi}
            disabled={aiBusy}
          >
            Clear AI
          </Button>
        </div>
      </div>
      {aiExplanation ? (
        <p className="text-xs text-muted-foreground">{aiExplanation}</p>
      ) : null}
    </div>
  );
}
