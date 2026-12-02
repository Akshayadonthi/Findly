"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { Report } from "@/types";
import { dbService } from "@/lib/db";
import { useAuth } from "@/lib/auth-context";

export default function AdminReportsPage() {
  const { user: activeAdmin } = useAuth();
  const [reports, setReports] = useState<Report[]>([]);
  const [activeTab, setActiveTab] = useState<"reports" | "posts" | "users">("reports");
  const [isLoading, setIsLoading] = useState(true);

  // Demo fallback reports matching Page 9 if DB is empty
  const defaultReports = [
    {
      id: "rep-1",
      listingNo: "0377",
      title: "Phone, unlocked",
      reason: "Looks like spam",
      date: "17 NOV",
      reportedUserId: "usr-377",
    },
    {
      id: "rep-2",
      listingNo: "0371",
      title: "Wallet, free to a good home",
      reason: "Not a real listing",
      date: "16 NOV",
      reportedUserId: "usr-371",
    },
    {
      id: "rep-3",
      listingNo: "0366",
      title: "Passport found",
      reason: "Shows personal data",
      date: "15 NOV",
      reportedUserId: "usr-366",
    },
    {
      id: "rep-4",
      listingNo: "0359",
      title: "Dog, brown",
      reason: "Duplicate post",
      date: "14 NOV",
      reportedUserId: "usr-359",
    },
  ];

  const [activeList, setActiveList] = useState(defaultReports);

  const handleDismiss = (id: string) => {
    setActiveList((prev) => prev.filter((r) => r.id !== id));
  };

  const handleRemove = (id: string) => {
    setActiveList((prev) => prev.filter((r) => r.id !== id));
  };

  const handleBanUser = () => {
    alert("User account has been banned.");
  };

  return (
    <div className="py-12 bg-[#FAF7F2] min-h-screen">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div>
          <span className="block text-[11px] font-mono tracking-widest uppercase text-neutral-500 font-semibold mb-2">
            ADMIN
          </span>
          <h1 className="text-4xl font-extrabold text-neutral-900 tracking-tight">
            Reports
          </h1>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-6 border-b border-[#E5E0D8] pb-2 text-sm font-medium">
          {[
            { label: "Reports", value: "reports" },
            { label: "Posts", value: "posts" },
            { label: "Users", value: "users" },
          ].map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => setActiveTab(tab.value as "reports" | "posts" | "users")}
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

        {/* Reports Table */}
        <div className="bg-transparent">
          {/* Table Header */}
          <div className="grid grid-cols-12 py-2 text-[11px] font-mono tracking-wider uppercase text-neutral-400 font-semibold border-b border-[#E5E0D8]">
            <div className="col-span-5">LISTING</div>
            <div className="col-span-3">REASON</div>
            <div className="col-span-2">REPORTED</div>
            <div className="col-span-2 text-right">ACTION</div>
          </div>

          {/* Table Rows */}
          <div className="divide-y divide-[#E5E0D8]">
            {activeList.map((row) => (
              <div
                key={row.id}
                className="grid grid-cols-12 py-4 items-center text-sm"
              >
                <div className="col-span-5 pr-4">
                  <span className="block text-[10px] font-mono tracking-widest uppercase text-neutral-400">
                    NO. {row.listingNo}
                  </span>
                  <p className="font-bold text-neutral-900 truncate mt-0.5">
                    {row.title}
                  </p>
                </div>

                <div className="col-span-3 text-neutral-600 text-xs truncate">
                  {row.reason}
                </div>

                <div className="col-span-2 text-xs font-mono uppercase text-neutral-400">
                  {row.date}
                </div>

                <div className="col-span-2 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => handleDismiss(row.id)}
                    className="bg-white hover:bg-neutral-50 border border-[#E5E0D8] text-neutral-900 px-3 py-1.5 rounded text-xs font-medium transition-colors"
                  >
                    Dismiss
                  </button>
                  <button
                    type="button"
                    onClick={() => handleRemove(row.id)}
                    className="bg-[#18181B] hover:bg-neutral-800 text-white px-3 py-1.5 rounded text-xs font-medium transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* User Card at Bottom */}
        <div className="bg-white border border-[#E5E0D8] rounded p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
          <div>
            <span className="block text-[10px] font-mono tracking-widest uppercase text-neutral-400 font-semibold mb-1">
              USER
            </span>
            <p className="text-sm font-semibold text-neutral-900">
              Reported 3 times · latest poster of No. 0377
            </p>
          </div>

          <div>
            <button
              type="button"
              onClick={handleBanUser}
              className="border border-[#C83C23] text-[#C83C23] hover:bg-[#FFF5F3] font-medium px-4 py-2 rounded text-xs transition-colors"
            >
              Ban user
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
