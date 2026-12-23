import React from "react";

interface AlQaedLogoProps {
  size?: number;
  className?: string;
}

export const AlQaedLogo: React.FC<AlQaedLogoProps> = ({ size = 40, className = "" }) => {
  return (
    <span
      className={`inline-flex items-center justify-center rounded-[11px] bg-brand text-on-brand font-extrabold shrink-0 select-none ${className}`}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.42) }}
      aria-hidden="true"
    >
      AQ
    </span>
  );
};
