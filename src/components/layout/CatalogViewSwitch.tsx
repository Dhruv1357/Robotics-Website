"use client";
import { LayoutGrid, List } from "lucide-react";

export type CatalogView = "cards" | "table";

export function CatalogViewSwitch({ value, onChange, label }: { value: CatalogView; onChange: (value: CatalogView) => void; label: string }) {
  return <div className="robotics-view-switch" role="group" aria-label={label}>
    <button type="button" aria-pressed={value === "cards"} onClick={() => onChange("cards")} className="robotics-view-switch__button"><LayoutGrid className="size-4" aria-hidden="true" /> Cards</button>
    <button type="button" aria-pressed={value === "table"} onClick={() => onChange("table")} className="robotics-view-switch__button"><List className="size-4" aria-hidden="true" /> List</button>
  </div>;
}
