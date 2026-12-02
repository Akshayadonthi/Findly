"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Home, Search, Plus, MessageSquare, User as UserIcon, X } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export const MobileNav: React.FC = () => {
  const pathname = usePathname();
  const router = useRouter();
  const { user } = useAuth();

  const navItems = [
    { name: "Home", href: "/", icon: Home },
    { name: "Browse", href: "/lost", icon: Search },
    { name: "Post", href: "/report", icon: Plus, isAction: true },
    { name: "Messages", href: "/messages", icon: MessageSquare, isAuth: true },
    { name: "Account", href: "/dashboard", icon: UserIcon, isAuth: true },
  ];

  const handleItemClick = (item: typeof navItems[0]) => {
    if (item.isAuth && !user) {
      router.push(`/login?redirect=${item.href}`);
    } else {
      router.push(item.href);
    }
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-t border-[#E5E0D8] md:hidden flex justify-around items-center h-16 px-2">
      {navItems.map((item, idx) => {
        const Icon = item.icon;
        const active = isActive(item.href);

        if (item.isAction) {
          return (
            <Link
              key={idx}
              href="/report"
              className="flex items-center justify-center h-10 w-10 bg-[#18181B] text-white rounded active:scale-95 transition-transform"
            >
              <Icon className="h-5 w-5" />
            </Link>
          );
        }

        if (item.isAuth) {
          return (
            <button
              key={idx}
              onClick={() => handleItemClick(item)}
              className={`flex flex-col items-center justify-center flex-1 h-full py-1 transition-colors ${
                active ? "text-neutral-900 font-bold" : "text-neutral-500 hover:text-neutral-900"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="text-[10px] font-mono tracking-wider mt-1">{item.name}</span>
            </button>
          );
        }

        return (
          <Link
            key={idx}
            href={item.href}
            className={`flex flex-col items-center justify-center flex-1 h-full py-1 transition-colors ${
              active ? "text-neutral-900 font-bold" : "text-neutral-500 hover:text-neutral-900"
            }`}
          >
            <Icon className="h-4 w-4" />
            <span className="text-[10px] font-mono tracking-wider mt-1">{item.name}</span>
          </Link>
        );
      })}
    </nav>
  );
};

export default MobileNav;
