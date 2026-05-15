"use client";

import { STATIC_CATEGORIES } from "@/domain/categories/registry";
import type { PoiCategory } from "@/domain/categories/types";
import { EVENT_CATEGORY_REGISTRY } from "@/domain/filters/eventCategories";
import type { EventCategory } from "@/domain/events/types";
import type { EventTimeFilter, FilterState } from "@/domain/filters/types";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

type Props = {
  filterState: FilterState;
  filteredCount: number;
  onToggleCategory: (id: PoiCategory, checked: boolean) => void;
  onToggleEventCategory: (id: EventCategory, checked: boolean) => void;
  onEventTimeFilter: (v: EventTimeFilter) => void;
};

export function FilterSidebar({
  filterState,
  filteredCount,
  onToggleCategory,
  onToggleEventCategory,
  onEventTimeFilter,
}: Props) {
  return (
    <aside className="flex max-h-[min(70vh,640px)] flex-col rounded-2xl border border-border/70 bg-card/95 p-4 shadow-lg shadow-stone-900/5 backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-foreground">
          Filters
        </h2>
        <Badge variant="secondary">{filteredCount} places</Badge>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Toggle categories. Many matches show clustered markers — zoom in to expand.
      </p>
      <Separator className="my-3" />
      <ScrollArea className="min-h-0 flex-1 pr-3">
        <ul className="space-y-3">
          {STATIC_CATEGORIES.map((cat) => (
            <li key={cat.id} className="flex items-start gap-3">
              <Checkbox
                id={`cat-${cat.id}`}
                checked={filterState.enabledCategories[cat.id]}
                onCheckedChange={(v) =>
                  onToggleCategory(cat.id, v === true)
                }
              />
              <div className="grid gap-0.5 leading-none">
                <Label htmlFor={`cat-${cat.id}`} className="cursor-pointer">
                  {cat.labelEn}
                </Label>
                <span className="text-xs text-muted-foreground">
                  {cat.labelPl}
                </span>
              </div>
            </li>
          ))}
        </ul>
        <Separator className="my-4" />
        <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Events
        </p>
        <div className="mb-3 flex flex-wrap gap-1.5">
          {(
            [
              ["any", "Any day"],
              ["today", "Today"],
              ["weekend", "Weekend"],
            ] as const
          ).map(([id, label]) => (
            <Button
              key={id}
              type="button"
              size="sm"
              variant={
                filterState.eventTimeFilter === id ? "default" : "outline"
              }
              className="h-8 rounded-full text-xs"
              onClick={() => onEventTimeFilter(id)}
            >
              {label}
            </Button>
          ))}
        </div>
        <ul className="space-y-2.5">
          {EVENT_CATEGORY_REGISTRY.map((cat) => (
            <li key={cat.id} className="flex items-start gap-3">
              <Checkbox
                id={`ev-cat-${cat.id}`}
                checked={filterState.enabledEventCategories[cat.id]}
                onCheckedChange={(v) =>
                  onToggleEventCategory(cat.id, v === true)
                }
              />
              <Label
                htmlFor={`ev-cat-${cat.id}`}
                className="flex cursor-pointer items-center gap-2 text-sm font-normal leading-snug"
              >
                <span aria-hidden>{cat.emoji}</span>
                {cat.labelEn}
              </Label>
            </li>
          ))}
        </ul>
      </ScrollArea>
    </aside>
  );
}
