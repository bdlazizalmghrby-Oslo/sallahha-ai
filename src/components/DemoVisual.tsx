"use client";

import React from "react";
import { DemoCase } from "@/lib/types";

export function DemoVisual({
  type,
  className = "w-full h-24",
}: {
  type: DemoCase["visualType"];
  className?: string;
}) {
  if (type === "washer_oe") {
    return (
      <svg viewBox="0 0 220 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="220" height="120" rx="14" fill="#0F172A" />
        <rect x="20" y="22" width="180" height="76" rx="10" fill="#1E293B" stroke="#334155" strokeWidth="2" />
        <rect x="34" y="36" width="94" height="48" rx="6" fill="#020617" stroke="#0EA5E9" strokeOpacity="0.4" />
        <text
          x="81"
          y="69"
          textAnchor="middle"
          fill="#38BDF8"
          fontSize="28"
          fontWeight="800"
          fontFamily="monospace"
        >
          OE
        </text>
        <circle cx="158" cy="50" r="10" fill="#0F172A" stroke="#64748B" strokeWidth="2" />
        <circle cx="158" cy="74" r="5" fill="#EF4444" />
        <rect x="172" y="70" width="16" height="8" rx="4" fill="#334155" />
      </svg>
    );
  }

  if (type === "check_engine") {
    return (
      <svg viewBox="0 0 220 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="220" height="120" rx="14" fill="#090D16" />
        <circle cx="110" cy="60" r="44" fill="#111827" stroke="#1F2937" strokeWidth="3" />
        <path
          d="M84 52H92V44H122V52H132L138 58V76H126L120 82H96L90 76H80V58L84 52Z"
          stroke="#F59E0B"
          strokeWidth="3.5"
          strokeLinejoin="round"
          fill="#F59E0B"
          fillOpacity="0.14"
        />
        <path d="M107 44V37M99 37H115M73 56V72M73 64H80" stroke="#F59E0B" strokeWidth="3.5" strokeLinecap="round" />
        <text x="110" y="109" textAnchor="middle" fill="#FBBF24" fontSize="10" fontWeight="700" fontFamily="monospace">
          CHECK ENGINE
        </text>
      </svg>
    );
  }

  if (type === "oil_pressure") {
    return (
      <svg viewBox="0 0 220 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="220" height="120" rx="14" fill="#18080A" />
        <circle cx="110" cy="58" r="42" fill="#2A0B10" stroke="#7F1D1D" strokeWidth="2.5" />
        <path
          d="M72 60H122L142 48L147 53L130 68H80L72 60Z"
          fill="#EF4444"
          fillOpacity="0.22"
          stroke="#EF4444"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M68 53H78V60M92 48H106M99 48V56" stroke="#EF4444" strokeWidth="3" strokeLinecap="round" />
        <path d="M148 63C148 63 153 71 153 74C153 76.8 150.8 79 148 79C145.2 79 143 76.8 143 74C143 71 148 63 148 63Z" fill="#EF4444" />
        <text x="110" y="109" textAnchor="middle" fill="#FCA5A5" fontSize="10" fontWeight="700" fontFamily="monospace">
          OIL PRESSURE LOW
        </text>
      </svg>
    );
  }

  if (type === "plumbing_leak") {
    return (
      <svg viewBox="0 0 220 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="220" height="120" rx="14" fill="#082F49" />
        <path d="M40 44H125C142 44 152 54 152 68V74" stroke="#94A3B8" strokeWidth="14" strokeLinecap="round" />
        <rect x="92" y="34" width="16" height="20" rx="3" fill="#CBD5E1" />
        <path
          d="M152 84C152 84 162 96 162 102C162 107.5 157.5 112 152 112C146.5 112 142 107.5 142 102C142 96 152 84 152 84Z"
          fill="#38BDF8"
        />
        <path
          d="M100 66C100 66 107 75 107 79.5C107 83.4 103.9 86.5 100 86.5C96.1 86.5 93 83.4 93 79.5C93 75 100 66 100 66Z"
          fill="#7DD3FC"
          fillOpacity="0.85"
        />
        <text x="58" y="96" fill="#BAE6FD" fontSize="11" fontWeight="700" fontFamily="monospace">
          PIPE LEAK
        </text>
      </svg>
    );
  }

  if (type === "breaker_trip") {
    return (
      <svg viewBox="0 0 220 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="220" height="120" rx="14" fill="#18181B" />
        <rect x="54" y="22" width="112" height="76" rx="8" fill="#27272A" stroke="#3F3F46" strokeWidth="2" />
        {[72, 102, 132].map((x, idx) => {
          const tripped = idx === 1;
          return (
            <g key={x}>
              <rect x={x} y="34" width="18" height="52" rx="4" fill="#18181B" stroke="#52525B" />
              <rect
                x={x + 3}
                y={tripped ? "60" : "42"}
                width="12"
                height="16"
                rx="2"
                fill={tripped ? "#EF4444" : "#10B981"}
              />
            </g>
          );
        })}
        <text x="110" y="110" textAnchor="middle" fill="#FCA5A5" fontSize="10" fontWeight="700" fontFamily="monospace">
          BREAKER TRIP
        </text>
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 220 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="220" height="120" rx="14" fill="#0F172A" />
      {[36, 52, 68, 84, 100, 116, 132, 148, 164, 180].map((x, idx) => {
        const heights = [22, 40, 62, 34, 72, 48, 66, 30, 44, 24];
        const h = heights[idx];
        const y = 60 - h / 2;
        return (
          <rect
            key={x}
            x={x}
            y={y}
            width="8"
            height={h}
            rx="4"
            fill={idx % 2 === 0 ? "#10B981" : "#34D399"}
            fillOpacity={0.85}
          />
        );
      })}
    </svg>
  );
}
