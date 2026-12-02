import React from "react";
import Link from "next/link";

export const CTASection: React.FC = () => {
  return (
    <section className="bg-[#18181B] text-white py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight leading-tight">
              Found something?<br />
              Give it a way home.
            </h2>
          </div>

          <div className="shrink-0">
            <Link
              href="/report/found"
              className="inline-block bg-white hover:bg-neutral-100 text-neutral-900 font-medium px-5 py-2.5 rounded text-sm transition-colors"
            >
              Post a found item
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CTASection;
