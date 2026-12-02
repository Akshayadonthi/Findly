import React from "react";
import Link from "next/link";

export const Footer: React.FC = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full bg-[#FAF7F2] border-t border-[#E5E0D8] py-8 text-xs font-mono tracking-wider text-neutral-500 uppercase mt-auto">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <span>&copy; {currentYear} FINDLY</span>
        </div>
        <div className="flex items-center gap-3">
          <Link href="/privacy" className="hover:text-neutral-900 transition-colors">
            PRIVACY
          </Link>
          <span>·</span>
          <Link href="/terms" className="hover:text-neutral-900 transition-colors">
            TERMS
          </Link>
          <span>·</span>
          <Link href="/safety" className="hover:text-neutral-900 transition-colors">
            REPORT ABUSE
          </Link>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
