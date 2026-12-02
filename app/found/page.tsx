"use client";

import React, { Suspense } from "react";
import BrowseListingsView from "@/components/items/BrowseListingsView";

export default function FoundPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-xs font-mono text-neutral-400">LOADING LISTINGS...</div>}>
      <BrowseListingsView initialType="found" />
    </Suspense>
  );
}
