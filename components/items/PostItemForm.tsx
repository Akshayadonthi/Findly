"use client";

import React, { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import { dbService } from "@/lib/db";
import { ItemType } from "@/types";
import { MapPin, Upload, X, CheckCircle2 } from "lucide-react";

interface PostItemFormProps {
  initialType?: ItemType;
}

const CATEGORIES = [
  "Wallet",
  "Keys",
  "Electronics",
  "Bags & Backpacks",
  "Watches & Jewelry",
  "Documents & IDs",
  "Clothing",
  "Accessories",
  "Other",
];

export const PostItemForm: React.FC<PostItemFormProps> = ({
  initialType = "lost",
}) => {
  const router = useRouter();
  const { user } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [type, setType] = useState<ItemType>(initialType);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Wallet");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [description, setDescription] = useState("");
  const [address, setAddress] = useState("");
  const [pinCoords, setPinCoords] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [verificationQuestion, setVerificationQuestion] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [images, setImages] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const files = Array.from(e.target.files);
    const newFiles = [...images, ...files].slice(0, 4);
    setImages(newFiles);

    const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
    setPreviewUrls(newPreviews);
  };

  const removeImage = (index: number) => {
    const updatedImages = images.filter((_, i) => i !== index);
    const updatedPreviews = previewUrls.filter((_, i) => i !== index);
    setImages(updatedImages);
    setPreviewUrls(updatedPreviews);
  };

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
    const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
    setPinCoords({ x, y });
  };

  const handleSubmit = async (e: React.FormEvent, isDraft = false) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!title.trim()) {
      setErrorMessage("Please enter an item title.");
      return;
    }
    if (!description.trim()) {
      setErrorMessage("Please provide a description of the item.");
      return;
    }

    setIsSubmitting(true);
    try {
      const reporterId = user?.id || "guest-" + Date.now().toString(36);
      
      const newItem = await dbService.createItem(
        {
          title: title.trim(),
          description: description.trim(),
          category,
          type,
          status: isDraft ? "closed" : "active",
          location: address.trim() || "Main Area",
          city: "Chennai",
          area: address.trim() || "General Area",
          date,
          additionalNotes: verificationQuestion.trim() ? `Verification: ${verificationQuestion.trim()}` : undefined,
          whatsappNumber: whatsappNumber.trim() || undefined,
          phoneNumber: whatsappNumber.trim() || undefined,
        },
        reporterId,
        images
      );

      setIsSuccess(true);
      setTimeout(() => {
        router.push(`/item/${newItem.id}`);
      }, 1200);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to publish listing.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="py-20 text-center space-y-4">
        <CheckCircle2 className="h-12 w-12 text-[#18181B] mx-auto" />
        <h2 className="text-2xl font-bold text-neutral-900">Listing Published!</h2>
        <p className="text-sm text-neutral-500">Redirecting to your new listing...</p>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => handleSubmit(e, false)} className="space-y-8 max-w-2xl mx-auto">
      
      {/* Header */}
      <div>
        <span className="block text-[11px] font-mono tracking-widest uppercase text-neutral-500 font-semibold mb-2">
          NEW LISTING
        </span>
        <h1 className="text-4xl font-extrabold text-neutral-900 tracking-tight">
          Post an item
        </h1>
      </div>

      {/* Error alert */}
      {errorMessage && (
        <div className="p-3 bg-[#FFF5F3] border border-[#FCA5A5] text-[#C83C23] text-xs font-mono">
          {errorMessage}
        </div>
      )}

      {/* Segmented Toggle: I lost it | I found it */}
      <div className="grid grid-cols-2 gap-0 border border-[#E5E0D8] rounded overflow-hidden">
        <button
          type="button"
          onClick={() => setType("lost")}
          className={`py-3 text-xs font-semibold tracking-wider uppercase transition-colors ${
            type === "lost"
              ? "bg-[#18181B] text-white"
              : "bg-white text-neutral-700 hover:bg-neutral-50"
          }`}
        >
          I lost it
        </button>
        <button
          type="button"
          onClick={() => setType("found")}
          className={`py-3 text-xs font-semibold tracking-wider uppercase transition-colors border-l border-[#E5E0D8] ${
            type === "found"
              ? "bg-[#18181B] text-white"
              : "bg-white text-neutral-700 hover:bg-neutral-50"
          }`}
        >
          I found it
        </button>
      </div>

      {/* TITLE */}
      <div>
        <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
          TITLE
        </label>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Black leather wallet"
          required
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
        />
      </div>

      {/* CATEGORY & DATE (2-Column) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
            CATEGORY
          </label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 focus:outline-none focus:border-neutral-900 transition-colors"
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
            DATE
          </label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 focus:outline-none focus:border-neutral-900 transition-colors"
          />
        </div>
      </div>

      {/* DESCRIPTION */}
      <div>
        <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
          DESCRIPTION
        </label>
        <textarea
          rows={4}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Colour, brand, marks, what was inside"
          required
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
        />
      </div>

      {/* PHOTOS, UP TO 4 */}
      <div>
        <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
          PHOTOS, UP TO 4
        </label>
        
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple
          onChange={handleImageChange}
          className="hidden"
        />

        <div
          onClick={() => fileInputRef.current?.click()}
          className="border border-dashed border-[#C5BFB5] hover:border-neutral-900 bg-[#F5F2EB]/50 hover:bg-[#F5F2EB] rounded p-8 text-center cursor-pointer transition-colors"
        >
          <Upload className="h-5 w-5 text-neutral-500 mx-auto mb-2" />
          <p className="text-sm text-neutral-600">Drop images here or choose files</p>
        </div>

        {/* Thumbnail Preview Row */}
        {previewUrls.length > 0 && (
          <div className="flex flex-wrap gap-3 mt-3">
            {previewUrls.map((url, idx) => (
              <div key={idx} className="relative w-20 h-20 border border-[#E5E0D8] rounded overflow-hidden">
                <img src={url} alt="upload preview" className="w-full h-full object-cover" />
                <button
                  type="button"
                  onClick={() => removeImage(idx)}
                  className="absolute top-1 right-1 bg-black/70 hover:bg-black text-white p-0.5 rounded-full"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ADDRESS */}
      <div>
        <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
          ADDRESS
        </label>
        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Where it was lost or found"
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
        />
      </div>

      {/* MAP · CLICK TO DROP A PIN */}
      <div>
        <div
          onClick={handleMapClick}
          className="relative w-full h-44 bg-[#E8E2D5] border border-[#D5CEBF] rounded overflow-hidden cursor-crosshair select-none flex items-end p-3"
        >
          {/* Subtle grid pattern background */}
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#18181B_1px,transparent_1px)] [background-size:16px_16px]" />

          {/* Interactive Dropped Pin */}
          <div
            className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150"
            style={{ left: `${pinCoords.x}%`, top: `${pinCoords.y}%` }}
          >
            <div className="h-3.5 w-3.5 rounded-full bg-[#C83C23] shadow-md border-2 border-white ring-4 ring-[#C83C23]/20 animate-pulse" />
          </div>

          <span className="relative z-10 text-[10px] font-mono tracking-widest uppercase text-neutral-600 bg-white/70 px-2 py-0.5 rounded-xs">
            MAP · CLICK TO DROP A PIN
          </span>
        </div>
      </div>

      {/* VERIFICATION QUESTION */}
      <div>
        <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
          VERIFICATION QUESTION
        </label>
        <input
          type="text"
          value={verificationQuestion}
          onChange={(e) => setVerificationQuestion(e.target.value)}
          placeholder="What is stamped inside the wallet?"
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
        />
        <p className="text-xs text-neutral-500 mt-1.5 leading-relaxed">
          Only the real owner should know the answer. Claimants are asked this before you share contact details.
        </p>
      </div>

      {/* WHATSAPP CONTACT NUMBER */}
      <div>
        <label className="block text-[11px] font-mono tracking-wider uppercase text-neutral-500 mb-1.5 font-semibold">
          WHATSAPP NUMBER (FOR DIRECT ONE-TAP CONTACT)
        </label>
        <input
          type="text"
          value={whatsappNumber}
          onChange={(e) => setWhatsappNumber(e.target.value)}
          placeholder="+91 9876543210"
          className="w-full px-3.5 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
        />
      </div>

      {/* Form Action Buttons */}
      <div className="flex items-center gap-3 pt-4">
        <button
          type="submit"
          disabled={isSubmitting}
          className="bg-[#18181B] hover:bg-neutral-800 text-white font-medium px-6 py-2.5 rounded text-sm transition-colors shadow-xs disabled:opacity-60"
        >
          {isSubmitting ? "Publishing..." : "Publish listing"}
        </button>

        <button
          type="button"
          onClick={(e) => handleSubmit(e, true)}
          disabled={isSubmitting}
          className="bg-white hover:bg-neutral-50 border border-[#E5E0D8] hover:border-neutral-900 text-neutral-900 font-medium px-6 py-2.5 rounded text-sm transition-colors disabled:opacity-60"
        >
          Save draft
        </button>
      </div>

    </form>
  );
};

export default PostItemForm;
