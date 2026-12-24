import React from "react";

interface AlQaedLogoProps {
  size?: number;
  className?: string;
}

export const AlQaedLogo: React.FC<AlQaedLogoProps> = ({ size = 34, className = "" }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 ${className}`}
      aria-hidden="true"
    >
      <rect width="40" height="40" rx="4" fill="currentColor" className="text-brand" />
      <path
        d="M11.5 29L18.2 11H21.8L28.5 29H24.9L23.4 24.7H16.6L15.1 29H11.5ZM17.6 21.7H22.4L20 14.6L17.6 21.7Z"
        fill="currentColor"
        className="text-on-brand"
      />
      <rect
        x="26.5"
        y="26.5"
        width="4.5"
        height="4.5"
        transform="rotate(45 28.75 28.75)"
        fill="currentColor"
        className="text-on-brand"
      />
    </svg>
  );
};
