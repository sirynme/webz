import React from "react";

interface DwtorLogoProps {
  variant?: "light" | "dark";
  className?: string;
}

export function DwtorLogo({ variant = "dark", className = "" }: DwtorLogoProps) {
  const textColor = variant === "light" ? "text-white" : "text-slate-950";
  const accentText = variant === "light" ? "text-cyan-400" : "text-cyan-600";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="dwtorGrad" x1="2" y1="2" x2="34" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#6366F1" />
          </linearGradient>
        </defs>
        <path
          d="M18 2.5L31 7.8V17.4C31 25.1 25.5 31.3 18 33.5C10.5 31.3 5 25.1 5 17.4V7.8L18 2.5Z"
          fill="#0B1120"
          stroke="url(#dwtorGrad)"
          strokeWidth="2"
        />
        <ellipse cx="18" cy="18" rx="7.5" ry="7.5" stroke="#22D3EE" strokeWidth="1.4" strokeOpacity="0.85" />
        <ellipse cx="18" cy="18" rx="4" ry="7.5" stroke="#818CF8" strokeWidth="1.3" />
        <line x1="10.5" y1="18" x2="25.5" y2="18" stroke="#22D3EE" strokeWidth="1.3" strokeOpacity="0.7" />
        <circle cx="18" cy="11" r="1.6" fill="#22D3EE" />
        <circle cx="18" cy="25" r="1.6" fill="#818CF8" />
        <circle cx="11" cy="18" r="1.6" fill="#22D3EE" />
        <circle cx="25" cy="18" r="1.6" fill="#818CF8" />
      </svg>
      <span className={`text-lg font-bold tracking-tight ${textColor}`}>
        DWTor<span className={accentText}>.cloud</span>
      </span>
    </span>
  );
}
