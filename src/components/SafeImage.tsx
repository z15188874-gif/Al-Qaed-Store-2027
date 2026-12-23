import React, { useState } from "react";
import { Package } from "lucide-react";

interface SafeImageProps {
  src: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  eager?: boolean;
  fetchPriority?: "high" | "low" | "auto";
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  width,
  height,
  className = "",
  eager = false,
  fetchPriority,
}) => {
  const [hasError, setHasError] = useState(false);

  if (hasError || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-[#0c101b] text-slate-400 border border-slate-800 ${className}`}
      >
        <Package className="w-8 h-8 mb-1 text-slate-400" aria-hidden="true" />
        <span className="text-xs font-arabic text-slate-300">الصورة غير متاحة</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      width={width}
      height={height}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      fetchPriority={fetchPriority}
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
