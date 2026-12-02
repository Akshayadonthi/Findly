"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Item } from "@/types";
import { useAuth } from "@/lib/auth-context";
import { dbService } from "@/lib/db";

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState<"posts" | "claims" | "resolved">("posts");
  const [items, setItems] = useState<Item[]>([]);
  const [notifications, setNotifications] = useState<string[]>([
    "New claim on your reported listing. Review claimant details.",
    "Potential match found in your area.",
    "Claim approved. Direct messages are now open.",
  ]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login?redirect=/dashboard");
      return;
    }

    const loadDashboard = async () => {
      setIsLoading(true);
      try {
        const userItems = await dbService.getUserItems(user.id);
        setItems(userItems);

        // Fetch actual notifications
        const notifs = await dbService.getNotifications(user.id);
        if (notifs.length > 0) {
          setNotifications(notifs.map((n) => n.title || n.message));
        }
      } catch (err) {
        console.error("Dashboard error:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadDashboard();
  }, [user, authLoading, router]);

  const filteredItems = items.filter((item) => {
    if (activeTab === "resolved") return item.status === "returned" || item.status === "closed";
    if (activeTab === "claims") return item.status === "pending_claim" || item.status === "claimed";
    return item.status === "active" || item.status === "lost" || item.status === "found";
  });

  return (
    <div className="py-12 bg-[#FAF7F2] min-h-screen">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Page Title */}
        <h1 className="text-4xl font-extrabold text-neutral-900 tracking-tight">
          Dashboard
        </h1>

        {/* 2-Column Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          
          {/* Left Column: Tabs & Items Table */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Tabs */}
            <div className="flex items-center gap-6 border-b border-[#E5E0D8] pb-2 text-sm font-medium">
              {[
                { label: "My posts", value: "posts" },
                { label: "My claims", value: "claims" },
                { label: "Resolved", value: "resolved" },
              ].map((tab) => (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => setActiveTab(tab.value as "posts" | "claims" | "resolved")}
                  className={`pb-2 relative transition-colors ${
                    activeTab === tab.value
                      ? "text-neutral-900 font-bold"
                      : "text-neutral-500 hover:text-neutral-900"
                  }`}
                >
                  {tab.label}
                  {activeTab === tab.value && (
                    <span className="absolute bottom-[-9px] left-0 right-0 h-[2px] bg-neutral-900"></span>
                  )}
                </button>
              ))}
            </div>

            {/* Items Table */}
            <div className="divide-y divide-[#E5E0D8]">
              {filteredItems.length === 0 ? (
                <div className="py-12 text-center text-xs font-mono text-neutral-400 uppercase">
                  No {activeTab} listings yet.
                </div>
              ) : (
                filteredItems.map((item, idx) => {
                  const itemNumber = item.id.replace(/\D/g, "").slice(-4) || String(idx + 400).padStart(4, "0");
                  const isFound = (item.type || item.status) === "found";
                  const statusText = item.status === "returned" ? "RESOLVED" : item.status === "pending_claim" ? "CLAIM PENDING" : "OPEN";

                  return (
                    <div
                      key={item.id}
                      className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 flex-1 min-w-0">
                        <span className="text-[11px] font-mono tracking-widest text-neutral-400 shrink-0">
                          NO. {itemNumber}
                        </span>

                        <span className="font-bold text-neutral-900 text-sm truncate flex-1">
                          {item.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-4 shrink-0">
                        {isFound ? (
                          <span className="bg-[#18181B] text-white text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase">
                            FOUND
                          </span>
                        ) : (
                          <span className="border border-[#C83C23] text-[#C83C23] text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase bg-white">
                            LOST
                          </span>
                        )}

                        <span className="text-[11px] font-mono tracking-wider text-neutral-500 uppercase w-28 text-center">
                          {statusText}
                        </span>

                        <Link
                          href={`/item/${item.id}`}
                          className="bg-white hover:bg-neutral-50 border border-[#E5E0D8] hover:border-neutral-900 text-neutral-900 font-medium px-4 py-1.5 rounded text-xs transition-colors"
                        >
                          Review
                        </Link>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>

          {/* Right Column: Notifications Card */}
          <div className="lg:col-span-4 w-full">
            <div className="bg-white border border-[#E5E0D8] rounded p-6 shadow-xs space-y-4">
              <h3 className="text-[11px] font-mono tracking-widest uppercase text-neutral-500 font-semibold">
                NOTIFICATIONS
              </h3>

              <div className="divide-y divide-neutral-100 space-y-3 pt-1">
                {notifications.map((note, idx) => (
                  <div key={idx} className="pt-3 first:pt-0">
                    <p className="text-xs text-neutral-700 leading-relaxed">
                      {note}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
