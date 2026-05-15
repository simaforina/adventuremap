import type { POI } from "@/domain/poi/types";

export type ResultPolicyOutcome = {
  /** All filtered POIs (optionally sorted by mock AI rank). Shown clustered on the map. */
  displayPois: POI[];
  filteredCount: number;
};

function sortByMatchedOrder(pois: POI[], rankOrder: string[]): POI[] {
  const order = new Map(rankOrder.map((id, i) => [id, i]));
  return [...pois].sort((a, b) => {
    const ia = order.get(a.id);
    const ib = order.get(b.id);
    if (ia !== undefined && ib !== undefined) return ia - ib;
    if (ia !== undefined) return -1;
    if (ib !== undefined) return 1;
    return 0;
  });
}

export function applyResultPolicy(
  filteredPois: POI[],
  options?: { matchedPoiIds?: string[] },
): ResultPolicyOutcome {
  const filteredCount = filteredPois.length;
  const rank = options?.matchedPoiIds;

  const displayPois =
    rank?.length && filteredCount > 0
      ? sortByMatchedOrder(filteredPois, rank)
      : filteredPois;

  return {
    displayPois,
    filteredCount,
  };
}
