import React from "react";
import { Check } from "lucide-react";

interface ToastProps {
  message: string | null;
}

export const Toast: React.FC<ToastProps> = ({ message }) => {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-5 inset-x-0 flex justify-center px-4 pointer-events-none z-50"
    >
      {message && (
        <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-[11px] bg-brand text-on-brand text-[13.5px] font-bold card-shadow pointer-events-auto">
          <Check className="w-4 h-4 shrink-0" strokeWidth={2.2} aria-hidden="true" />
          <span>{message}</span>
        </div>
      )}
    </div>
  );
};
