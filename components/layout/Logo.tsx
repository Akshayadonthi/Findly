import React from "react";
import Link from "next/link";

interface LogoProps {
  className?: string;
  size?: "sm" | "md" | "lg";
}

export const Logo: React.FC<LogoProps> = ({
  className = "",
  size = "md",
}) => {
  const textSizes = {
    sm: "text-lg",
    md: "text-xl",
    lg: "text-2xl",
  };

  return (
    <Link href="/" className={`inline-flex items-baseline font-bold tracking-tight text-neutral-900 group select-none ${textSizes[size]} ${className}`}>
      <span>Findly</span>
      <span className="text-neutral-900 font-extrabold">.</span>
    </Link>
  );
};

export default Logo;
