"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MessageCircle, AlertTriangle, CheckCircle2 } from "lucide-react";
import { dbService } from "@/lib/db";
import { useAuth } from "@/lib/auth-context";
import { Item } from "@/types";

const PASTEL_COLORS = [
  "#EAE3D2", // Sand
  "#D5DDD6", // Sage
  "#D2D9E2", // Soft Blue
  "#DFD8DD", // Dusty Mauve
];

export default function ItemDetailPage() {
  const { id } = useParams() as { id: string };
  const router = useRouter();
  const { user } = useAuth();

  const [item, setItem] = useState<Item | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [claimAnswer, setClaimAnswer] = useState("");
  const [isSubmittingClaim, setIsSubmittingClaim] = useState(false);
  const [claimSuccess, setClaimSuccess] = useState(false);

  useEffect(() => {
    const fetchItem = async () => {
      setIsLoading(true);
      try {
        const data = await dbService.getItemById(id, user?.id);
        setItem(data);
      } catch (err) {
        console.error("Error loading item details:", err);
      } finally {
        setIsLoading(false);
      }
    };

    if (id) fetchItem();
  }, [id, user]);

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimAnswer.trim() || !item) return;

    if (!user) {
      router.push(`/login?redirect=/item/${item.id}`);
      return;
    }

    setIsSubmittingClaim(true);
    try {
      await dbService.createClaim(item.id, user.id, claimAnswer.trim());
      setClaimSuccess(true);
      setClaimAnswer("");
    } catch (err) {
      console.error("Claim error:", err);
    } finally {
      setIsSubmittingClaim(false);
    }
  };

  const openWhatsApp = () => {
    if (!item) return;
    const phone = item.whatsappNumber || item.phoneNumber;
    const cleanPhone = phone ? phone.replace(/[^0-9]/g, "") : "";
    const msg = encodeURIComponent(`Hi! I saw your post on Findly regarding "${item.title}". Is it still available?`);
    const url = cleanPhone ? `https://wa.me/${cleanPhone}?text=${msg}` : `https://wa.me/?text=${msg}`;
    window.open(url, "_blank");
  };

  if (isLoading) {
    return (
      <div className="py-24 text-center bg-[#FAF7F2] min-h-screen">
        <p className="text-xs font-mono uppercase tracking-widest text-neutral-400">LOADING LISTING DETAILS...</p>
      </div>
    );
  }

  if (!item) {
    return (
      <div className="py-24 text-center bg-[#FAF7F2] min-h-screen space-y-4">
        <h1 className="text-2xl font-bold text-neutral-900">Listing Not Found</h1>
        <p className="text-sm text-neutral-500">This item may have been removed or resolved.</p>
        <Link href="/lost" className="inline-block text-xs font-mono tracking-wider uppercase underline">
          &larr; BACK TO LISTINGS
        </Link>
      </div>
    );
  }

  const isFound = (item.type || item.status) === "found";
  const itemNumber = item.id.replace(/\D/g, "").slice(-4) || "0412";
  const pastelBg = PASTEL_COLORS[Math.abs(item.id.split("").reduce((acc, c) => acc + c.charCodeAt(0), 0)) % PASTEL_COLORS.length];
  const primaryImage = item.imageUrl || (item.images && item.images.length > 0 ? item.images[0].publicUrl : undefined);

  // Extract verification prompt
  const verificationQuestion = item.additionalNotes?.includes("Verification:")
    ? item.additionalNotes.replace("Verification:", "").trim()
    : "What identifying details or marks does this item have?";

  const locationName = item.area || item.location || item.city || "Main Area";

  return (
    <div className="py-10 md:py-14 bg-[#FAF7F2] min-h-screen">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Back Link */}
        <div>
          <Link
            href="/lost"
            className="inline-flex items-center gap-1.5 text-xs font-mono tracking-widest uppercase text-neutral-500 hover:text-neutral-900 transition-colors"
          >
            &larr; BACK TO LISTINGS
          </Link>
        </div>

        {/* 2-Column Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
          
          {/* Left Column: Photos & Location Box */}
          <div className="lg:col-span-6 space-y-4">
            
            {/* Hero Photo Box */}
            <div
              className="relative w-full h-80 sm:h-96 border border-[#E5E0D8] rounded-xs overflow-hidden flex flex-col justify-between p-4"
              style={{ backgroundColor: primaryImage ? "#F0EDE6" : pastelBg }}
            >
              <span className="text-xs font-mono tracking-widest text-neutral-600 uppercase">
                NO. {itemNumber}
              </span>

              {primaryImage && (
                <img
                  src={primaryImage}
                  alt={item.title}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              )}
            </div>

            {/* Thumbnails Row */}
            <div className="grid grid-cols-3 gap-3">
              {[0, 1, 2].map((idx) => {
                const img = item.images && item.images[idx] ? item.images[idx].publicUrl : null;
                const thumbColor = PASTEL_COLORS[(idx + 1) % PASTEL_COLORS.length];
                return (
                  <div
                    key={idx}
                    className="h-24 border border-[#E5E0D8] rounded-xs overflow-hidden relative"
                    style={{ backgroundColor: img ? "#F0EDE6" : thumbColor }}
                  >
                    {img && (
                      <img src={img} alt="thumbnail" className="w-full h-full object-cover" />
                    )}
                  </div>
                );
              })}
            </div>

            {/* Location Map Box */}
            <div className="relative w-full h-36 bg-[#E8E2D5] border border-[#D5CEBF] rounded-xs overflow-hidden p-4 flex items-end">
              <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:16px_16px]" />
              
              {/* Center Pin */}
              <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
                <div className="h-3 w-3 rounded-full bg-[#C83C23] border border-white ring-4 ring-[#C83C23]/20" />
              </div>

              <span className="relative z-10 text-[10px] font-mono tracking-widest uppercase text-neutral-600">
                {locationName.toUpperCase()}
              </span>
            </div>

          </div>

          {/* Right Column: Listing Details & Claim Card */}
          <div className="lg:col-span-6 space-y-6">
            
            {/* Status Badge */}
            <div>
              {isFound ? (
                <span className="bg-[#18181B] text-white text-[11px] font-bold px-2.5 py-1 tracking-wider uppercase inline-block">
                  FOUND
                </span>
              ) : (
                <span className="border border-[#C83C23] text-[#C83C23] text-[11px] font-bold px-2.5 py-1 tracking-wider uppercase inline-block bg-white">
                  LOST
                </span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl sm:text-4xl font-extrabold text-neutral-900 tracking-tight leading-tight">
              {item.title}
            </h1>

            {/* Description */}
            <p className="text-sm text-neutral-600 leading-relaxed">
              {item.description}
            </p>

            {/* Metadata Table */}
            <div className="border-t border-[#E5E0D8] pt-4 space-y-3 text-sm">
              <div className="grid grid-cols-3 py-1 border-b border-neutral-100">
                <span className="text-xs font-mono uppercase text-neutral-400">PLACE</span>
                <span className="col-span-2 text-neutral-900 font-medium">{item.location || item.city}</span>
              </div>

              <div className="grid grid-cols-3 py-1 border-b border-neutral-100">
                <span className="text-xs font-mono uppercase text-neutral-400">DATE</span>
                <span className="col-span-2 text-neutral-900 font-medium">
                  {item.date ? new Date(item.date).toLocaleDateString("en-US", { day: "numeric", month: "short", year: "numeric" }) : "Recent"}
                </span>
              </div>

              <div className="grid grid-cols-3 py-1 border-b border-neutral-100">
                <span className="text-xs font-mono uppercase text-neutral-400">CATEGORY</span>
                <span className="col-span-2 text-neutral-900 font-medium">{item.category}</span>
              </div>

              <div className="grid grid-cols-3 py-1 border-b border-neutral-100">
                <span className="text-xs font-mono uppercase text-neutral-400">STATUS</span>
                <span className="col-span-2 text-neutral-900 font-medium capitalize">{item.status}</span>
              </div>
            </div>

            {/* "Is this yours?" Verification Claim Card */}
            <div className="bg-white border border-[#E5E0D8] rounded p-6 shadow-xs space-y-4">
              <div>
                <h3 className="text-lg font-bold text-neutral-900">Is this yours?</h3>
                <p className="text-xs text-neutral-500 leading-relaxed mt-1">
                  Answer the finder&apos;s question. Contact details are shared after they approve.
                </p>
              </div>

              {claimSuccess ? (
                <div className="p-4 bg-[#F1F9F5] border border-[#A7F3D0] rounded text-sm text-[#065F46] flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Your claim response has been submitted to the reporter!</span>
                </div>
              ) : (
                <form onSubmit={handleClaimSubmit} className="space-y-3">
                  <div>
                    <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
                      {verificationQuestion.toUpperCase()}
                    </label>
                    <textarea
                      rows={3}
                      value={claimAnswer}
                      onChange={(e) => setClaimAnswer(e.target.value)}
                      placeholder="Describe unique details only the owner knows..."
                      required
                      className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmittingClaim}
                    className="w-full bg-[#18181B] hover:bg-neutral-800 text-white font-medium py-3 rounded text-sm transition-colors shadow-xs disabled:opacity-60"
                  >
                    {isSubmittingClaim ? "Submitting..." : "Submit claim"}
                  </button>
                </form>
              )}

              {/* Direct WhatsApp Contact Button */}
              {(item.whatsappNumber || item.phoneNumber) && (
                <button
                  type="button"
                  onClick={openWhatsApp}
                  className="w-full bg-[#25D366] hover:bg-[#20BA5C] text-white font-medium py-2.5 rounded text-sm flex items-center justify-center gap-2 transition-colors shadow-xs"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Chat directly via WhatsApp</span>
                </button>
              )}
            </div>

            {/* Report listing link */}
            <div className="pt-2">
              <Link
                href="/safety"
                className="text-[11px] font-mono tracking-wider uppercase text-neutral-400 hover:text-neutral-900 transition-colors"
              >
                REPORT THIS LISTING
              </Link>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
