"use client";

import React from "react";
import Link from "next/link";
import { Item } from "@/types";

interface ItemCardProps {
  item: Item;
  index?: number;
}

const PASTEL_COLORS = [
  "#EAE3D2", // Sand
  "#D5DDD6", // Sage
  "#D2D9E2", // Soft Blue
  "#DFD8DD", // Dusty Mauve
];

export const ItemCard: React.FC<ItemCardProps> = ({ item, index = 0 }) => {
  const primaryImage = item.imageUrl || (item.images && item.images.length > 0 ? item.images[0].publicUrl : undefined);
  const itemType = item.type || (item.status === "found" ? "found" : "lost");
  const isFound = itemType === "found";

  // Derive item number: e.g. "NO. 0412" or last 4 digits of item ID
  const itemNumber = item.id.replace(/\D/g, "").slice(-4) || String(index + 400).padStart(4, "0");
  
  // Format date: e.g. "17 NOV"
  const formattedDate = item.date
    ? new Date(item.date).toLocaleDateString("en-US", { day: "numeric", month: "short" }).toUpperCase()
    : "RECENT";

  // Format location: e.g. "MAIN LIBRARY"
  const locationText = (item.area || item.location || item.city || "GENERAL AREA").toUpperCase();

  // Consistent pastel color for placeholder
  const pastelBg = PASTEL_COLORS[Math.abs(item.id.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0)) % PASTEL_COLORS.length];

  return (
    <Link
      href={`/item/${item.id}`}
      className="group block bg-white border border-[#E5E0D8] hover:border-neutral-900 transition-colors overflow-hidden"
    >
      {/* Listing Number */}
      <div className="px-4 pt-3 pb-1.5 flex items-center justify-between text-[11px] font-mono tracking-widest text-neutral-500 uppercase">
        <span>NO. {itemNumber}</span>
      </div>

      {/* Photo Area */}
      <div
        className="relative w-full h-48 overflow-hidden flex items-end justify-start p-3"
        style={{ backgroundColor: primaryImage ? "#F0EDE6" : pastelBg }}
      >
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={item.title}
            className="absolute inset-0 w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
          />
        ) : (
          <span className="relative z-10 text-[10px] font-mono tracking-widest text-neutral-500 uppercase select-none">
            PHOTO
          </span>
        )}
      </div>

      {/* Card Body */}
      <div className="p-4 pt-3.5 space-y-1.5">
        <div>
          {isFound ? (
            <span className="bg-[#18181B] text-white text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase inline-block">
              FOUND
            </span>
          ) : (
            <span className="border border-[#C83C23] text-[#C83C23] text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase inline-block bg-white">
              LOST
            </span>
          )}
        </div>

        <h4 className="font-bold text-neutral-900 text-base leading-snug group-hover:underline line-clamp-1">
          {item.title}
        </h4>

        <div className="text-[11px] font-mono tracking-wider text-neutral-500 uppercase truncate">
          {locationText} · {formattedDate}
        </div>
      </div>
    </Link>
  );
};

export default ItemCard;
