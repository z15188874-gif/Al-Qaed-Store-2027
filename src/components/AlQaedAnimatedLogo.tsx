import React from "react";

interface AlQaedAnimatedLogoProps {
  className?: string;
  size?: number;
}

export const AlQaedAnimatedLogo: React.FC<AlQaedAnimatedLogoProps> = ({
  className = "",
  size = 56
}) => {
  return (
    <div className={`relative flex items-center justify-center shrink-0 select-none ${className}`} style={{ width: size, height: size }}>
      {/* Outer Rotating Glowing Space Circle */}
      <div className="absolute inset-0 rounded-full animate-[spin_12s_linear_infinite] pointer-events-none opacity-80">
        <svg className="w-full h-full" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Subtle thin outer orbit ring with gap */}
          <circle 
            cx="50" 
            cy="50" 
            r="44" 
            stroke="url(#orbitGradient)" 
            strokeWidth="1" 
            strokeDasharray="140 30 10 30" 
            className="opacity-70"
          />
          {/* Glowing tech dashes on the orbit */}
          <circle 
            cx="50" 
            cy="50" 
            r="44" 
            stroke="#06b6d4" 
            strokeWidth="1.5" 
            strokeDasharray="4 20" 
            strokeLinecap="round"
            className="animate-[pulse_2s_infinite_alternate]"
          />
          <defs>
            <linearGradient id="orbitGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.8" />
              <stop offset="50%" stopColor="#06b6d4" stopOpacity="0.2" />
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.8" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Cyber Circuit Wires that Glow and Have Flowing Signal Effects */}
      <div className="absolute inset-0 pointer-events-none">
        <svg className="w-full h-full" viewBox="0 0 105 105" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Left Circuit Lines */}
          <path 
            d="M 2 40 L 15 40 L 25 50 L 32 50" 
            stroke="#3b82f6" 
            strokeWidth="1" 
            className="opacity-45"
          />
          <path 
            d="M 2 40 L 15 40 L 25 50 L 32 50" 
            stroke="#67e8f9" 
            strokeWidth="1.5" 
            strokeDasharray="5 15"
            strokeDashoffset="20"
            className="animate-[circuitFlow_3s_linear_infinite]"
          />
          <circle cx="2" cy="40" r="1.5" fill="#3b82f6" className="animate-ping" />
          <circle cx="2" cy="40" r="1.2" fill="#67e8f9" />

          <path 
            d="M 5 55 L 18 55 L 23 50 L 32 50" 
            stroke="#3b82f6" 
            strokeWidth="1" 
            className="opacity-45"
          />
          <circle cx="5" cy="55" r="1.2" fill="#67e8f9" />
          
          {/* Right Circuit Lines */}
          <path 
            d="M 103 40 L 90 40 L 80 50 L 73 50" 
            stroke="#3b82f6" 
            strokeWidth="1" 
            className="opacity-45"
          />
          <path 
            d="M 103 40 L 90 40 L 80 50 L 73 50" 
            stroke="#67e8f9" 
            strokeWidth="1.5" 
            strokeDasharray="5 15"
            strokeDashoffset="10"
            className="animate-[circuitFlow_3s_linear_infinite]"
          />
          <circle cx="103" cy="40" r="1.5" fill="#3b82f6" className="animate-ping" />
          <circle cx="103" cy="40" r="1.2" fill="#67e8f9" />

          <path 
            d="M 100 55 L 87 55 L 82 50 L 73 50" 
            stroke="#3b82f6" 
            strokeWidth="1" 
            className="opacity-45"
          />
          <circle cx="100" cy="55" r="1.2" fill="#67e8f9" />

          {/* Animation Styles */}
          <style dangerouslySetInnerHTML={{__html: `
            @keyframes circuitFlow {
              to {
                stroke-dashoffset: -20;
              }
            }
          `}} />
        </svg>
      </div>

      {/* Main Luxury Intersecting Chrome Metal Monogram Symbol (A and Q) */}
      <svg 
        className="relative z-10 w-[82%] h-[82%] drop-shadow-[0_0_15px_rgba(59,130,246,0.6)] hover:scale-105 transition-transform duration-300" 
        viewBox="0 0 100 100" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {/* Luxurious Multi-stop Silver Metallic/Chrome Gradients */}
          <linearGradient id="chromeLeft" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="25%" stopColor="#cbd5e1" />
            <stop offset="50%" stopColor="#94a3b8" />
            <stop offset="75%" stopColor="#cbd5e1" />
            <stop offset="100%" stopColor="#475569" />
          </linearGradient>

          <linearGradient id="chromeRight" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" />
            <stop offset="30%" stopColor="#e2e8f0" />
            <stop offset="60%" stopColor="#64748b" />
            <stop offset="85%" stopColor="#94a3b8" />
            <stop offset="100%" stopColor="#334155" />
          </linearGradient>

          <linearGradient id="cyberBlue" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60a5fa" />
            <stop offset="50%" stopColor="#06b6d4" />
            <stop offset="100%" stopColor="#3b82f6" />
          </linearGradient>

          {/* Glow filter for inner core illumination */}
          <filter id="glowFilter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Ambient Back Glow */}
        <circle 
          cx="50" 
          cy="48" 
          r="18" 
          fill="#1d4ed8" 
          opacity="0.25" 
          filter="url(#glowFilter)"
          className="animate-[pulse_3s_infinite]"
        />

        {/* --- Q SYMBOL (Circular metal ring behind right side of A) --- */}
        <path 
          d="M 52 35 A 18 18 0 1 1 42 63 L 53 71 M 51 51 C 52 51 53 53 52 55"
          stroke="url(#chromeRight)"
          strokeWidth="6"
          strokeLinecap="round"
          className="opacity-95"
          filter="drop-shadow(0px 2px 4px rgba(0,0,0,0.5))"
        />
        {/* Glowing cyber accent inside the Q tail */}
        <circle 
          cx="55" 
          cy="73" 
          r="2.5" 
          fill="url(#cyberBlue)" 
          className="animate-pulse"
        />

        {/* --- A SYMBOL (High-end futuristic architecture) --- */}
        {/* A - Left Leg */}
        <path 
          d="M 47 18 L 26 68 L 33 68 L 47 34 L 50 18 Z" 
          fill="url(#chromeLeft)"
          filter="drop-shadow(2px 2px 3px rgba(0,0,0,0.4))"
        />
        {/* A - Right Leg */}
        <path 
          d="M 53 18 L 74 68 L 67 68 L 53 34 L 50 18 Z" 
          fill="url(#chromeRight)"
          filter="drop-shadow(-2px 2px 3px rgba(0,0,0,0.4))"
        />
        {/* A - Curved Crossbar with Glowing Central Node Core */}
        <path 
          d="M 37 50 L 58 50" 
          stroke="url(#chromeLeft)" 
          strokeWidth="4" 
          strokeLinecap="round"
        />
        <path 
          d="M 38 50 L 50 42 L 57 50" 
          stroke="url(#cyberBlue)" 
          strokeWidth="1.5" 
          strokeLinecap="round"
          className="opacity-90 animate-pulse"
        />

        {/* Center Glowing Energy Core representing the brand spirit */}
        <circle 
          cx="50" 
          cy="42" 
          r="2" 
          fill="#e0f2fe" 
          filter="drop-shadow(0 0 4px #06b6d4)"
        />
        <circle 
          cx="50" 
          cy="42" 
          r="1" 
          fill="#ffffff" 
        />
      </svg>

      {/* Futuristic Cyber Ring Overlay */}
      <div className="absolute inset-2 border border-sky-400/10 rounded-full animate-[spin_6s_linear_infinite_reverse] pointer-events-none" />
    </div>
  );
};
