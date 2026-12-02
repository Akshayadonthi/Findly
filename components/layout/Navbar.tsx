"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  LogOut,
  User as UserIcon,
  LayoutDashboard,
  MessageSquare,
  Bell,
  ShieldCheck
} from "lucide-react";
import Logo from "./Logo";
import { useAuth } from "@/lib/auth-context";
import { getInitials } from "@/lib/utils";
import { dbService } from "@/lib/db";
import NotificationDrawer from "@/components/notifications/NotificationDrawer";

export const Navbar: React.FC = () => {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showNotifDrawer, setShowNotifDrawer] = useState(false);
  const [unreadNotifCount, setUnreadNotifCount] = useState(0);

  const { user, signOut } = useAuth();
  
  useEffect(() => {
    setMounted(true);
  }, []);

  const currentUser = mounted ? user : null;
  const role = currentUser?.role || "user";

  useEffect(() => {
    if (!user) return;
    const fetchUnread = async () => {
      try {
        const notifs = await dbService.getNotifications(user.id);
        setUnreadNotifCount(notifs.filter(n => !n.isRead).length);
      } catch (e) {
        console.error("Error loading notification count:", e);
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 15000);
    return () => clearInterval(interval);
  }, [user, showNotifDrawer]);

  const handleSignOut = () => {
    signOut();
    setShowDropdown(false);
    setIsOpen(false);
  };

  const isActive = (path: string) => pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full bg-[#FAF7F2]/95 backdrop-blur-xs border-b border-[#E5E0D8]/60 transition-colors">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          
          {/* Brand Logo */}
          <div className="flex items-center">
            <Logo size="md" />
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 lg:gap-8 text-sm">
            <Link
              href="/lost"
              className={`transition-colors ${
                isActive("/lost") || isActive("/browse")
                  ? "text-neutral-900 font-semibold"
                  : "text-neutral-700 hover:text-neutral-900 font-normal"
              }`}
            >
              Browse
            </Link>

            <Link
              href="/#how-it-works"
              className="text-neutral-700 hover:text-neutral-900 transition-colors font-normal"
            >
              How it works
            </Link>

            {currentUser && (
              <>
                <Link
                  href="/dashboard"
                  className={`transition-colors ${
                    isActive("/dashboard")
                      ? "text-neutral-900 font-semibold"
                      : "text-neutral-700 hover:text-neutral-900 font-normal"
                  }`}
                >
                  Dashboard
                </Link>

                <Link
                  href="/messages"
                  className={`transition-colors ${
                    isActive("/messages")
                      ? "text-neutral-900 font-semibold"
                      : "text-neutral-700 hover:text-neutral-900 font-normal"
                  }`}
                >
                  Messages
                </Link>
              </>
            )}

            {/* Post an item CTA Button */}
            <Link
              href="/report"
              className="bg-[#18181B] hover:bg-neutral-800 text-white font-medium px-4 py-2 rounded text-sm transition-colors shadow-xs"
            >
              Post an item
            </Link>

            {/* User State */}
            {currentUser ? (
              <div className="flex items-center gap-3 relative ml-1">
                {/* Notification Bell */}
                <button
                  type="button"
                  onClick={() => setShowNotifDrawer(true)}
                  className="relative p-1.5 text-neutral-600 hover:text-neutral-900 transition-colors"
                  title="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadNotifCount > 0 && (
                    <span className="absolute top-0 right-0 h-2 w-2 bg-[#C83C23] rounded-full"></span>
                  )}
                </button>

                {/* Avatar / Profile Dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowDropdown(!showDropdown)}
                    className="h-8 w-8 rounded-full bg-neutral-900 text-white text-xs font-semibold flex items-center justify-center hover:bg-neutral-800 transition-colors"
                  >
                    {getInitials(currentUser.name)}
                  </button>

                  {showDropdown && (
                    <div className="absolute right-0 mt-2 w-52 bg-white rounded-md border border-[#E5E0D8] shadow-lg py-1.5 z-50 text-xs">
                      <div className="px-3 py-2 border-b border-neutral-100">
                        <p className="font-semibold text-neutral-900 truncate">{currentUser.name}</p>
                        <p className="text-neutral-400 truncate text-[11px]">{currentUser.email}</p>
                      </div>

                      <Link
                        href="/dashboard"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-2 px-3 py-2 text-neutral-700 hover:bg-neutral-50 transition-colors"
                      >
                        <LayoutDashboard className="h-3.5 w-3.5" /> Dashboard
                      </Link>

                      <Link
                        href="/messages"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-2 px-3 py-2 text-neutral-700 hover:bg-neutral-50 transition-colors"
                      >
                        <MessageSquare className="h-3.5 w-3.5" /> Messages
                      </Link>

                      <Link
                        href="/profile"
                        onClick={() => setShowDropdown(false)}
                        className="flex items-center gap-2 px-3 py-2 text-neutral-700 hover:bg-neutral-50 transition-colors"
                      >
                        <UserIcon className="h-3.5 w-3.5" /> My Profile
                      </Link>

                      {role === "admin" && (
                        <Link
                          href="/admin"
                          onClick={() => setShowDropdown(false)}
                          className="flex items-center gap-2 px-3 py-2 text-[#C83C23] font-medium hover:bg-neutral-50 transition-colors"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" /> Admin Panel
                        </Link>
                      )}

                      <div className="border-t border-neutral-100 mt-1"></div>

                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2 px-3 py-2 text-neutral-600 hover:bg-neutral-50 text-left transition-colors"
                      >
                        <LogOut className="h-3.5 w-3.5" /> Sign out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <Link
                href="/login"
                className="text-neutral-900 font-medium hover:underline text-sm transition-colors"
              >
                Sign in
              </Link>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <Link
              href="/report"
              className="bg-[#18181B] text-white text-xs font-medium px-3 py-1.5 rounded"
            >
              Post item
            </Link>

            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-1.5 text-neutral-700 hover:text-neutral-900"
              aria-label="Toggle Menu"
            >
              {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer */}
      {isOpen && (
        <div className="md:hidden border-t border-[#E5E0D8] bg-[#FAF7F2] px-4 py-4 space-y-3 text-sm">
          <Link
            href="/lost"
            onClick={() => setIsOpen(false)}
            className="block py-1.5 text-neutral-800 font-medium"
          >
            Browse Listings
          </Link>

          <Link
            href="/#how-it-works"
            onClick={() => setIsOpen(false)}
            className="block py-1.5 text-neutral-800 font-medium"
          >
            How it works
          </Link>

          {currentUser ? (
            <>
              <Link
                href="/dashboard"
                onClick={() => setIsOpen(false)}
                className="block py-1.5 text-neutral-800 font-medium"
              >
                Dashboard
              </Link>

              <Link
                href="/messages"
                onClick={() => setIsOpen(false)}
                className="block py-1.5 text-neutral-800 font-medium"
              >
                Messages
              </Link>

              <button
                onClick={handleSignOut}
                className="block py-1.5 text-neutral-500 font-medium text-left"
              >
                Sign out
              </button>
            </>
          ) : (
            <Link
              href="/login"
              onClick={() => setIsOpen(false)}
              className="block py-1.5 text-neutral-900 font-semibold"
            >
              Sign in
            </Link>
          )}
        </div>
      )}

      {/* Notification Drawer */}
      {currentUser && (
        <NotificationDrawer
          isOpen={showNotifDrawer}
          onClose={() => setShowNotifDrawer(false)}
        />
      )}
    </header>
  );
};

export default Navbar;
