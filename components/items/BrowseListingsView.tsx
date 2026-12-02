"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import ItemGrid from "./ItemGrid";
import LoadingGrid from "../common/LoadingSkeleton";
import { Item, FilterState } from "@/types";
import { dbService } from "@/lib/db";
import { getCurrentUserLocation } from "@/lib/geo";

interface BrowseListingsViewProps {
  initialType?: "all" | "lost" | "found";
}

const CATEGORIES = [
  "All categories",
  "Electronics",
  "Bags & Backpacks",
  "Keys",
  "Wallets & Purses",
  "Watches & Jewelry",
  "Documents & IDs",
  "Clothing",
  "Accessories",
  "Other",
];

export const BrowseListingsView: React.FC<BrowseListingsViewProps> = ({
  initialType = "all",
}) => {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [isLoading, setIsLoading] = useState(true);
  const [items, setItems] = useState<Item[]>([]);
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);

  const [type, setType] = useState<"all" | "lost" | "found">(
    (searchParams.get("type") as "all" | "lost" | "found") || initialType
  );
  const [searchQuery, setSearchQuery] = useState(searchParams.get("q") || "");
  const [category, setCategory] = useState(searchParams.get("category") || "");
  const [dateFilter, setDateFilter] = useState(searchParams.get("date") || "");
  const [distanceKm, setDistanceKm] = useState<number | undefined>(
    searchParams.get("distance") ? Number(searchParams.get("distance")) : undefined
  );
  const [sortBy, setSortBy] = useState<"newest" | "oldest">(
    (searchParams.get("sortBy") as "newest" | "oldest") || "newest"
  );

  // Sync state with URL params
  useEffect(() => {
    const params = new URLSearchParams();
    if (searchQuery) params.set("q", searchQuery);
    if (type !== "all") params.set("type", type);
    if (category && category !== "All categories") params.set("category", category);
    if (dateFilter) params.set("date", dateFilter);
    if (distanceKm) params.set("distance", String(distanceKm));
    if (sortBy !== "newest") params.set("sortBy", sortBy);

    const qs = params.toString();
    const currentPath = window.location.pathname;
    router.replace(qs ? `${currentPath}?${qs}` : currentPath, { scroll: false });
  }, [type, searchQuery, category, dateFilter, distanceKm, sortBy, router]);

  // Fetch items based on active filters
  useEffect(() => {
    const fetchListings = async () => {
      setIsLoading(true);
      try {
        const filterState: FilterState = {
          searchQuery,
          type: type === "all" ? undefined : type,
          category: category === "All categories" ? "" : category,
          city: "",
          location: "",
          date: "",
          status: "active",
          sortBy,
          maxDistanceKm: distanceKm,
          userLat: userCoords?.lat,
          userLng: userCoords?.lng,
        };

        const results = await dbService.getItems(filterState);
        setItems(results);
      } catch (err) {
        console.error("Error fetching listings:", err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchListings();
  }, [type, searchQuery, category, dateFilter, distanceKm, sortBy, userCoords]);

  const handleResetFilters = () => {
    setType("all");
    setSearchQuery("");
    setCategory("");
    setDateFilter("");
    setDistanceKm(undefined);
    setSortBy("newest");
  };

  const handleDistanceChange = async (val: string) => {
    if (!val) {
      setDistanceKm(undefined);
      return;
    }
    const dist = Number(val);
    setDistanceKm(dist);

    if (!userCoords) {
      try {
        const loc = await getCurrentUserLocation();
        setUserCoords({ lat: loc.latitude, lng: loc.longitude });
      } catch (e) {
        console.warn("Location permission not granted:", e);
      }
    }
  };

  return (
    <div className="py-12 bg-[#FAF7F2] min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Page Title */}
        <h1 className="text-4xl sm:text-5xl font-extrabold text-neutral-900 tracking-tight mb-10">
          Browse listings
        </h1>

        {/* 2-Column Layout */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 items-start">
          
          {/* Left Column: Filters Sidebar */}
          <div className="md:col-span-3 space-y-6">
            
            {/* TYPE Filter */}
            <div>
              <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-2 font-semibold">
                TYPE
              </label>
              <div className="space-y-2">
                {[
                  { label: "All", value: "all" },
                  { label: "Lost", value: "lost" },
                  { label: "Found", value: "found" },
                ].map((opt) => (
                  <label key={opt.value} className="flex items-center gap-2.5 cursor-pointer text-sm text-neutral-800">
                    <input
                      type="radio"
                      name="itemType"
                      checked={type === opt.value}
                      onChange={() => setType(opt.value as "all" | "lost" | "found")}
                      className="h-4 w-4 accent-[#18181B] cursor-pointer"
                    />
                    <span>{opt.label}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* CATEGORY Filter */}
            <div>
              <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-2 font-semibold">
                CATEGORY
              </label>
              <select
                value={category || "All categories"}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 focus:outline-none focus:border-neutral-900 transition-colors"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            {/* DATE Filter */}
            <div>
              <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-2 font-semibold">
                DATE
              </label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 focus:outline-none focus:border-neutral-900 transition-colors"
              >
                <option value="">Any time</option>
                <option value="today">Today</option>
                <option value="week">Past week</option>
                <option value="month">Past month</option>
              </select>
            </div>

            {/* WITHIN (Distance) Filter */}
            <div>
              <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-2 font-semibold">
                WITHIN
              </label>
              <select
                value={distanceKm !== undefined ? String(distanceKm) : ""}
                onChange={(e) => handleDistanceChange(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 focus:outline-none focus:border-neutral-900 transition-colors"
              >
                <option value="">Any distance</option>
                <option value="5">Within 5 km</option>
                <option value="10">Within 10 km</option>
                <option value="25">Within 25 km</option>
                <option value="50">Within 50 km</option>
              </select>
            </div>

            {/* RESET FILTERS */}
            <div className="pt-2">
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[11px] font-mono tracking-wider uppercase text-neutral-500 hover:text-neutral-900 transition-colors"
              >
                RESET FILTERS
              </button>
            </div>

          </div>

          {/* Right Column: Search & Item Grid */}
          <div className="md:col-span-9 space-y-4">
            
            {/* Search Input & Sort Dropdown */}
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by keyword"
                  className="w-full px-4 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
                />
              </div>

              <div className="w-full sm:w-48 shrink-0">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as "newest" | "oldest")}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 focus:outline-none focus:border-neutral-900 transition-colors"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                </select>
              </div>
            </div>

            {/* Showing Count */}
            <div className="text-[11px] font-mono tracking-wider uppercase text-neutral-500 pt-2 pb-1">
              SHOWING {items.length} {items.length === 1 ? "LISTING" : "LISTINGS"}
            </div>

            {/* 3-Column Item Grid */}
            {isLoading ? (
              <LoadingGrid count={6} columns={3} />
            ) : (
              <ItemGrid
                items={items}
                columns={3}
                emptyTitle="No listings match your criteria"
                emptyDescription="Try selecting another category or clearing your search filters."
                onClearFilters={handleResetFilters}
              />
            )}

          </div>

        </div>

      </div>
    </div>
  );
};

export default BrowseListingsView;
