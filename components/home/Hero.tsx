"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

export const Hero: React.FC = () => {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"lost" | "found">("lost");
  const [keyword, setKeyword] = useState("");
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set("q", keyword.trim());
    if (location.trim()) params.set("location", location.trim());
    if (category.trim()) params.set("category", category.trim());
    params.set("type", activeTab);

    router.push(`/lost?${params.toString()}`);
  };

  return (
    <section className="pt-12 pb-16 lg:pt-16 lg:pb-20 bg-[#FAF7F2]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          
          {/* Left Column: Headline & Action Buttons */}
          <div className="lg:col-span-7 space-y-6">
            <p className="text-xs font-mono uppercase tracking-widest text-neutral-500">
              LOST &amp; FOUND, DONE PROPERLY
            </p>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-extrabold tracking-tight text-neutral-900 leading-[1.08]">
              Lost it?<br />
              Someone<br />
              may<br />
              <span className="relative inline-block">
                be holding it.
                <span className="absolute left-0 bottom-1 w-full h-[5px] bg-[#C83C23]"></span>
              </span>
            </h1>

            <p className="text-base text-neutral-600 max-w-lg leading-relaxed pt-2">
              Post what you lost or found. Listings are compared by place, date and description, and you are connected only once ownership is proven.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-4">
              <Link
                href="/report/lost"
                className="bg-[#18181B] hover:bg-neutral-800 text-white font-medium px-5 py-2.5 rounded text-sm transition-colors"
              >
                I lost something
              </Link>
              <Link
                href="/report/found"
                className="bg-transparent hover:bg-white border border-neutral-300 hover:border-neutral-900 text-neutral-900 font-medium px-5 py-2.5 rounded text-sm transition-colors"
              >
                I found something
              </Link>
            </div>
          </div>

          {/* Right Column: Search Card */}
          <div className="lg:col-span-5 w-full">
            <div className="bg-white border border-[#E5E0D8] rounded p-6 shadow-xs">
              
              {/* Segmented Toggle: Lost | Found */}
              <div className="grid grid-cols-2 gap-2 mb-6">
                <button
                  type="button"
                  onClick={() => setActiveTab("lost")}
                  className={`py-2 text-xs font-semibold tracking-wider uppercase transition-colors rounded ${
                    activeTab === "lost"
                      ? "bg-[#18181B] text-white"
                      : "bg-white border border-[#E5E0D8] text-neutral-700 hover:border-neutral-400"
                  }`}
                >
                  Lost
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("found")}
                  className={`py-2 text-xs font-semibold tracking-wider uppercase transition-colors rounded ${
                    activeTab === "found"
                      ? "bg-[#18181B] text-white"
                      : "bg-white border border-[#E5E0D8] text-neutral-700 hover:border-neutral-400"
                  }`}
                >
                  Found
                </button>
              </div>

              {/* Search Form */}
              <form onSubmit={handleSearch} className="space-y-4">
                <div>
                  <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
                    WHAT IS IT
                  </label>
                  <input
                    type="text"
                    value={keyword}
                    onChange={(e) => setKeyword(e.target.value)}
                    placeholder="Black wallet, house keys..."
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
                    WHERE
                  </label>
                  <input
                    type="text"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    placeholder="Place or area"
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
                    CATEGORY
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 focus:outline-none focus:border-neutral-900 transition-colors"
                  >
                    <option value="">Any category</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Bags & Backpacks">Bags &amp; Backpacks</option>
                    <option value="Keys">Keys</option>
                    <option value="Wallets & Purses">Wallets &amp; Purses</option>
                    <option value="Watches & Jewelry">Watches &amp; Jewelry</option>
                    <option value="Documents & IDs">Documents &amp; IDs</option>
                    <option value="Clothing">Clothing</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Other">Other</option>
                  </select>
                </div>

                <button
                  type="submit"
                  className="w-full mt-2 bg-[#C83C23] hover:bg-[#B3351E] text-white font-medium py-3 rounded text-sm transition-colors shadow-xs"
                >
                  Search listings
                </button>
              </form>

            </div>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;
