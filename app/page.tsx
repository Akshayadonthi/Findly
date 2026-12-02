"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Hero from "@/components/home/Hero";
import HowItWorks from "@/components/home/HowItWorks";
import CTASection from "@/components/home/CTASection";
import ItemGrid from "@/components/items/ItemGrid";
import LoadingGrid from "@/components/common/LoadingSkeleton";
import { dbService } from "@/lib/db";
import { Item } from "@/types";

export default function Home() {
  const [recentItems, setRecentItems] = useState<Item[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const loadItems = async () => {
      try {
        const allItems = await dbService.getItems();
        setRecentItems(allItems.slice(0, 4));
      } catch (err) {
        console.error("Error loading homepage items:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadItems();
  }, []);

  return (
    <div className="flex flex-col w-full bg-[#FAF7F2]">
      {/* 1. Hero Section & Search Card */}
      <Hero />

      {/* 2. Recently Posted Section (Page 1) */}
      <section className="py-12 bg-[#FAF7F2]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          
          {/* Divider Line above section */}
          <div className="border-t border-[#E5E0D8] pt-8 mb-8">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-neutral-900 tracking-tight">
                Recently posted
              </h2>
              <Link
                href="/lost"
                className="text-xs font-mono font-semibold tracking-wider uppercase text-neutral-900 hover:text-[#C83C23] transition-colors"
              >
                VIEW ALL &rarr;
              </Link>
            </div>
          </div>

          {isLoading ? (
            <LoadingGrid count={4} columns={4} />
          ) : (
            <ItemGrid items={recentItems} columns={4} />
          )}

        </div>
      </section>

      {/* 3. How It Works Section (Page 1) */}
      <HowItWorks />

      {/* 4. Callout Banner (Page 2) */}
      <CTASection />
    </div>
  );
}
