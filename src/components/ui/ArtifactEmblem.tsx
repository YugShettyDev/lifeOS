import React from "react";
import type { ArtifactShape } from "../../types";

interface ArtifactEmblemProps {
  shape: ArtifactShape;
  color: string;
  size?: number;
  locked?: boolean;
  glow?: boolean;
}

export function ArtifactEmblem({
  shape,
  color,
  size = 36,
  locked = false,
  glow = false,
}: ArtifactEmblemProps) {
  const stroke = locked ? "rgb(var(--text-muted) / 0.45)" : color;
  const fillSoft = locked ? "rgb(var(--border-color) / 0.25)" : `${color}28`;
  const fillAccent = locked ? "rgb(var(--text-muted) / 0.18)" : `${color}55`;

  const renderGlyph = () => {
    switch (shape) {
      case "shield":
        return (
          <>
            <path d="M20 5l11 4.5v8.8c0 7.2-4.6 12.6-11 16.2-6.4-3.6-11-9-11-16.2V9.5L20 5z" fill={fillSoft} stroke={stroke} strokeWidth="1.8" />
            <path d="M20 10.5v18" stroke={stroke} strokeWidth="1.4" opacity="0.65" />
            <circle cx="20" cy="18" r="3.2" fill={stroke} />
          </>
        );
      case "crown":
        return (
          <>
            <path d="M7 27l2.5-13 6 5.5L20 10l4.5 9.5 6-5.5L33 27H7z" fill={fillSoft} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <rect x="7" y="29" width="26" height="3" rx="1.5" fill={stroke} />
            <circle cx="20" cy="8.5" r="2" fill={stroke} />
          </>
        );
      case "monolith":
        return (
          <>
            <polygon points="20,4 28,11 26,34 14,34 12,11" fill={fillSoft} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <line x1="20" y1="9" x2="20" y2="29" stroke={stroke} strokeWidth="1.6" />
            <circle cx="20" cy="16" r="2.6" fill={stroke} />
          </>
        );
      case "sun":
        return (
          <>
            <circle cx="20" cy="20" r="8" fill={fillSoft} stroke={stroke} strokeWidth="1.8" />
            <circle cx="20" cy="20" r="3.5" fill={stroke} />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="20"
                y1="5.5"
                x2="20"
                y2="9.5"
                stroke={stroke}
                strokeWidth="1.8"
                strokeLinecap="round"
                transform={`rotate(${deg} 20 20)`}
              />
            ))}
          </>
        );
      case "compass":
        return (
          <>
            <circle cx="20" cy="20" r="13" fill={fillSoft} stroke={stroke} strokeWidth="1.7" />
            <polygon points="20,9.5 23.5,20 20,30.5 16.5,20" fill={fillAccent} stroke={stroke} strokeWidth="1.4" strokeLinejoin="round" />
            <polygon points="20,9.5 22.8,20 17.2,20" fill={stroke} />
          </>
        );
      case "hourglass":
        return (
          <>
            <line x1="11" y1="7" x2="29" y2="7" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
            <line x1="11" y1="33" x2="29" y2="33" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
            <path d="M13 7c0 6.5 7 9.5 7 13s-7 6.5-7 13h14c0-6.5-7-9.5-7-13s7-6.5 7-13H13z" fill={fillSoft} stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
            <polygon points="16.5,29 23.5,29 20,23" fill={stroke} />
          </>
        );
      case "prism":
        return (
          <>
            <polygon points="20,5 33,20 20,35 7,20" fill={fillSoft} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <polygon points="20,10 28,20 20,30 12,20" fill={fillAccent} stroke={stroke} strokeWidth="1.1" />
            <circle cx="20" cy="20" r="2.5" fill={stroke} />
          </>
        );
      case "astrolabe":
        return (
          <>
            <circle cx="20" cy="20" r="13.5" fill={fillSoft} stroke={stroke} strokeWidth="1.6" />
            <ellipse cx="20" cy="20" rx="13.5" ry="5.5" stroke={stroke} strokeWidth="1.3" transform="rotate(-28 20 20)" fill="none" />
            <ellipse cx="20" cy="20" rx="13.5" ry="5.5" stroke={stroke} strokeWidth="1.3" transform="rotate(28 20 20)" fill="none" />
            <circle cx="20" cy="20" r="3" fill={stroke} />
          </>
        );
      case "ring":
        return (
          <>
            <circle cx="20" cy="20" r="12.5" fill="none" stroke={fillAccent} strokeWidth="4.5" />
            <circle cx="20" cy="20" r="12.5" fill="none" stroke={stroke} strokeWidth="1.8" />
            <circle cx="20" cy="7.5" r="2.8" fill={stroke} />
          </>
        );
      case "lattice":
        return (
          <>
            <rect x="7" y="7" width="26" height="26" rx="7" fill={fillSoft} stroke={stroke} strokeWidth="1.7" />
            {[14, 20, 26].map((x) =>
              [14, 20, 26].map((y) => (
                <circle
                  key={`${x}-${y}`}
                  cx={x}
                  cy={y}
                  r={x === 20 && y === 20 ? 2.4 : 1.6}
                  fill={stroke}
                  opacity={x === 20 && y === 20 ? 1 : 0.65}
                />
              ))
            )}
          </>
        );
      case "tile":
        return (
          <>
            <rect x="8" y="8" width="24" height="24" rx="7" fill={fillSoft} stroke={stroke} strokeWidth="1.8" />
            <rect x="14" y="14" width="12" height="12" rx="3.5" fill={stroke} />
          </>
        );
      case "quill":
        return (
          <>
            <path d="M29 7C21 8 14 14 12 24l-3 9 9-3c10-2 16-9 17-17-2-3-3-4-6-6z" fill={fillSoft} stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
            <line x1="10" y1="30" x2="26" y2="14" stroke={stroke} strokeWidth="1.6" strokeLinecap="round" />
          </>
        );
      case "crest":
        return (
          <>
            <polygon points="20,5 32,12 29,28 20,35 11,28 8,12" fill={fillSoft} stroke={stroke} strokeWidth="1.8" strokeLinejoin="round" />
            <path d="M14 21l4 4 8-9" fill="none" stroke={stroke} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
          </>
        );
      case "key":
        return (
          <>
            <circle cx="14.5" cy="14.5" r="6.5" fill={fillSoft} stroke={stroke} strokeWidth="1.8" />
            <circle cx="14.5" cy="14.5" r="2.2" fill={stroke} />
            <path d="M19.5 19.5L32 32M27 27l3.5-3.5M24 24l3.5-3.5" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          </>
        );
      case "lantern":
        return (
          <>
            <path d="M15 9h10l3 6-2 14H14l-2-14 3-6z" fill={fillSoft} stroke={stroke} strokeWidth="1.7" strokeLinejoin="round" />
            <line x1="16" y1="6" x2="24" y2="6" stroke={stroke} strokeWidth="1.8" strokeLinecap="round" />
            <circle cx="20" cy="20" r="3.5" fill={stroke} />
          </>
        );
      case "seal":
      default:
        return (
          <>
            <polygon points="20,5 25,9 31,9 31,15 35,20 31,25 31,31 25,31 20,35 15,31 9,31 9,25 5,20 9,15 9,9 15,9" fill={fillSoft} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
            <circle cx="20" cy="20" r="5" fill={stroke} />
          </>
        );
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      className="shrink-0"
      style={
        glow && !locked
          ? { filter: `drop-shadow(0 6px 14px ${color}45)` }
          : undefined
      }
      aria-hidden="true"
    >
      {renderGlyph()}
    </svg>
  );
}
