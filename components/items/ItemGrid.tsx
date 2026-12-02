import React from "react";
import { Item } from "@/types";
import ItemCard from "./ItemCard";
import EmptyState from "../common/EmptyState";

interface ItemGridProps {
  items: Item[];
  columns?: 3 | 4;
  emptyTitle?: string;
  emptyDescription?: string;
  onClearFilters?: () => void;
}

export const ItemGrid: React.FC<ItemGridProps> = ({
  items,
  columns = 4,
  emptyTitle = "No listings found",
  emptyDescription = "There are no reported items matching your criteria.",
  onClearFilters,
}) => {
  if (items.length === 0) {
    return (
      <div className="py-16 text-center border border-[#E5E0D8] bg-white p-8">
        <EmptyState
          title={emptyTitle}
          description={emptyDescription}
          actionLabel={onClearFilters ? "Reset Filters" : undefined}
          onAction={onClearFilters}
        />
      </div>
    );
  }

  const gridClass = columns === 3
    ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
    : "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6";

  return (
    <div className={gridClass}>
      {items.map((item, idx) => (
        <ItemCard key={item.id} item={item} index={idx} />
      ))}
    </div>
  );
};

export default ItemGrid;
