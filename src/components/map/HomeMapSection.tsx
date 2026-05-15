"use client";

import dynamic from "next/dynamic";

const HomeExplorer = dynamic(
  () =>
    import("@/components/home/HomeExplorer").then((m) => ({
      default: m.HomeExplorer,
    })),
  {
    ssr: false,
    loading: () => (
      <div className="flex min-h-[min(58vh,560px)] w-full items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/20 text-sm text-muted-foreground">
        Loading map…
      </div>
    ),
  },
);

export function HomeMapSection() {
  return <HomeExplorer />;
}
