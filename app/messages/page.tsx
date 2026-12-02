"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Conversation, Message, Item } from "@/types";
import { useAuth } from "@/lib/auth-context";
import { dbService } from "@/lib/db";

export default function MessagesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [isLoading, setIsLoading] = useState(true);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeConvId, setActiveConvId] = useState<string | null>(null);
  const [activeItem, setActiveItem] = useState<Item | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [isSending, setIsSending] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.push("/login?redirect=/messages");
      return;
    }

    const loadConversations = async () => {
      setIsLoading(true);
      try {
        const data = await dbService.getConversations(user.id);
        setConversations(data);
        if (data.length > 0) {
          setActiveConvId(data[0].id);
          setActiveItem(data[0].item || null);
          const msgs = await dbService.getMessages(data[0].id);
          setMessages(msgs);
        }
      } catch (err) {
        console.error("Error loading conversations:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadConversations();
  }, [user, authLoading, router]);

  const handleSelectConv = async (conv: Conversation) => {
    setActiveConvId(conv.id);
    setActiveItem(conv.item || null);
    try {
      const msgs = await dbService.getMessages(conv.id);
      setMessages(msgs);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || !activeConvId || !user) return;

    setIsSending(true);
    try {
      const sent = await dbService.sendMessage(activeConvId, user.id, inputText.trim());
      setMessages((prev) => [...prev, sent]);
      setInputText("");
    } catch (e) {
      console.error("Error sending message:", e);
    } finally {
      setIsSending(false);
    }
  };

  const activeConv = conversations.find((c) => c.id === activeConvId);

  return (
    <div className="py-12 bg-[#FAF7F2] min-h-screen">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-6">
        
        {/* Page Title */}
        <h1 className="text-4xl font-extrabold text-neutral-900 tracking-tight">
          Messages
        </h1>

        {/* Master Container: Left sidebar + Right chat pane */}
        <div className="bg-white border border-[#E5E0D8] rounded flex flex-col md:flex-row overflow-hidden min-h-[580px] shadow-xs">
          
          {/* Left Column: Conversations List */}
          <div className="w-full md:w-72 shrink-0 border-r border-[#E5E0D8] bg-[#FAF7F2]/40 flex flex-col">
            <div className="p-3.5 border-b border-[#E5E0D8] text-[11px] font-mono tracking-wider uppercase text-neutral-500 font-semibold">
              INBOX ({conversations.length})
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-[#E5E0D8]">
              {conversations.length === 0 ? (
                <div className="p-6 text-center text-xs text-neutral-400">
                  No conversations yet. Messages from item claims will appear here.
                </div>
              ) : (
                conversations.map((conv, idx) => {
                  const itemNumber = conv.item?.id ? conv.item.id.replace(/\D/g, "").slice(-4) : String(idx + 400).padStart(4, "0");
                  const isSelected = conv.id === activeConvId;
                  return (
                    <button
                      key={conv.id}
                      type="button"
                      onClick={() => handleSelectConv(conv)}
                      className={`w-full text-left p-4 transition-colors ${
                        isSelected ? "bg-white border-l-2 border-l-[#18181B]" : "hover:bg-[#FAF7F2]"
                      }`}
                    >
                      <span className="block text-[10px] font-mono tracking-widest text-neutral-500 uppercase">
                        NO. {itemNumber}
                      </span>
                      <p className="font-bold text-neutral-900 text-sm mt-0.5 truncate">
                        {conv.item?.title || "Item Discussion"}
                      </p>
                      <p className="text-xs text-neutral-500 truncate mt-1">
                        {conv.lastMessage || "Conversation started"}
                      </p>
                    </button>
                  );
                })
              )}
            </div>
          </div>

          {/* Right Column: Active Conversation */}
          <div className="flex-1 flex flex-col bg-white">
            {activeConv ? (
              <>
                {/* Header */}
                <div className="p-4 border-b border-[#E5E0D8] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="bg-[#18181B] text-white text-[10px] font-bold px-2 py-0.5 tracking-wider uppercase">
                      {(activeItem?.type || activeItem?.status || "FOUND").toUpperCase()}
                    </span>
                    <span className="font-bold text-neutral-900 text-sm">
                      {activeItem?.title || "Conversation"}
                    </span>
                  </div>

                  <Link
                    href={`/item/${activeItem?.id || ""}`}
                    className="text-[11px] font-mono tracking-wider uppercase text-neutral-500 hover:text-neutral-900"
                  >
                    VIEW ITEM &rarr;
                  </Link>
                </div>

                {/* Status Divider */}
                <div className="py-2.5 bg-[#FAF7F2]/60 border-b border-[#E5E0D8] text-center text-[11px] font-mono tracking-widest text-neutral-500 uppercase">
                  CLAIM APPROVED · {new Date().toLocaleDateString("en-US", { day: "numeric", month: "short" }).toUpperCase()}
                </div>

                {/* Message Bubble Feed */}
                <div className="flex-1 p-6 overflow-y-auto space-y-4">
                  {messages.length === 0 ? (
                    <div className="py-12 text-center text-xs font-mono text-neutral-400 uppercase">
                      Start your conversation below
                    </div>
                  ) : (
                    messages.map((msg) => {
                      const isMe = msg.senderId === user?.id;
                      return (
                        <div
                          key={msg.id}
                          className={`flex ${isMe ? "justify-end" : "justify-start"}`}
                        >
                          <div
                            className={`max-w-md p-3.5 rounded text-sm leading-relaxed ${
                              isMe
                                ? "bg-[#18181B] text-white"
                                : "bg-white border border-[#E5E0D8] text-neutral-900"
                            }`}
                          >
                            <p>{msg.message}</p>
                            <span
                              className={`block text-[10px] font-mono mt-1 ${
                                isMe ? "text-neutral-400 text-right" : "text-neutral-500"
                              }`}
                            >
                              {new Date(msg.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Input Bar */}
                <form onSubmit={handleSendMessage} className="p-4 border-t border-[#E5E0D8] flex items-center gap-3">
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Write a message"
                    className="flex-1 px-4 py-2.5 text-sm bg-white border border-[#E5E0D8] rounded text-neutral-900 placeholder:text-neutral-400 focus:outline-none focus:border-neutral-900 transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={isSending || !inputText.trim()}
                    className="bg-[#18181B] hover:bg-neutral-800 text-white font-medium px-6 py-2.5 rounded text-sm transition-colors disabled:opacity-50"
                  >
                    Send
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center text-xs font-mono text-neutral-400 uppercase">
                Select a conversation to view messages
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
