"use client";

import React, { Suspense } from "react";
import PostItemForm from "@/components/items/PostItemForm";

export default function ReportFoundPage() {
  return (
    <div className="py-12 bg-[#FAF7F2] min-h-screen">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Suspense fallback={<div className="py-20 text-center text-xs font-mono text-neutral-400">LOADING FORM...</div>}>
          <PostItemForm initialType="found" />
        </Suspense>
      </div>
    </div>
  );
}
