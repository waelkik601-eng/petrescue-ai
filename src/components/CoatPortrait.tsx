import { useEffect, useState } from "react";
import { ShelterAnimal } from "../types";

interface CoatPortraitProps {
  animal: ShelterAnimal;
  className?: string;
  compact?: boolean;
}

/**
 * Tries the primary uploaded image filename (/images/petXX.jpg),
 * then /src/assets/images/petXX.jpg, and gracefully renders a warm
 * coat-accurate illustrated portrait matching species, color, and pattern.
 */
export function CoatPortrait({ animal, className = "", compact = false }: CoatPortraitProps) {
  const [sourceIndex, setSourceIndex] = useState(0);

  useEffect(() => {
    setSourceIndex(0);
  }, [animal.photoUrl, animal.fallbackPhotoUrl]);

  const candidates = [animal.photoUrl, animal.fallbackPhotoUrl].filter(
    (url): url is string => Boolean(url)
  );
  const activeUrl = candidates[sourceIndex];

  if (activeUrl) {
    return (
      <img
        src={activeUrl}
        alt={`${animal.name}, a ${animal.coatColor.toLowerCase()} ${animal.type} (${animal.shelterLabel})`}
        referrerPolicy="no-referrer"
        onError={() => setSourceIndex((prev) => prev + 1)}
        style={{ objectPosition: animal.objectPosition || "center" }}
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const primary = animal.accentSwatch || "#7D6B59";
  const secondary = animal.secondarySwatch || "#E8E1D5";
  const pattern = animal.coatPattern.toLowerCase();
  const isCat = animal.type === "cat";
  const isVeryLight = ["white", "cream"].includes(animal.coatColor.toLowerCase());

  return (
    <div
      className={`relative w-full h-full flex flex-col items-center justify-center overflow-hidden bg-[#EFECE6] ${className}`}
      role="img"
      aria-label={`${animal.name} coat preview: ${animal.coatColor}, ${animal.coatPattern}`}
    >
      <div
        className="absolute inset-0 opacity-20"
        style={{
          background: `radial-gradient(circle at 50% 42%, ${primary} 0%, transparent 68%)`,
        }}
      />

      <svg
        viewBox="0 0 240 180"
        className={`relative select-none ${compact ? "w-28 h-24" : "w-44 h-36"}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <ellipse cx="120" cy="160" rx="58" ry="8" fill="#1C1B18" fillOpacity="0.06" />

        {isCat ? (
          <g>
            <path
              d="M84 74L72 34L106 56Z"
              fill={primary}
              stroke={isVeryLight ? "#C8C1B6" : "none"}
              strokeWidth={isVeryLight ? "2" : "0"}
            />
            <path d="M84 68L78 44L98 58Z" fill={secondary} fillOpacity="0.65" />
            <path
              d="M156 74L168 34L134 56Z"
              fill={primary}
              stroke={isVeryLight ? "#C8C1B6" : "none"}
              strokeWidth={isVeryLight ? "2" : "0"}
            />
            <path d="M156 68L162 44L142 58Z" fill={secondary} fillOpacity="0.65" />
            <path
              d="M68 158C68 124 88 106 120 106C152 106 172 124 172 158Z"
              fill={primary}
              stroke={isVeryLight ? "#C8C1B6" : "none"}
              strokeWidth={isVeryLight ? "1.5" : "0"}
            />
            {(pattern.includes("bicolor") || pattern.includes("spotted")) && (
              <path
                d="M100 158C100 132 108 112 120 112C132 112 140 132 140 158Z"
                fill="#F7F5F0"
              />
            )}
            <ellipse
              cx="120"
              cy="84"
              rx="40"
              ry="33"
              fill={primary}
              stroke={isVeryLight ? "#C8C1B6" : "none"}
              strokeWidth={isVeryLight ? "1.5" : "0"}
            />
            {pattern.includes("tabby") && (
              <g stroke={secondary} strokeWidth="3.5" strokeLinecap="round" strokeOpacity="0.72">
                <path d="M108 58L112 68" />
                <path d="M120 56V69" />
                <path d="M132 58L128 68" />
                <path d="M84 82L98 84" />
                <path d="M156 82L142 84" />
              </g>
            )}
            {pattern.includes("bicolor") && (
              <path d="M120 82L102 110C112 116 128 116 138 110Z" fill="#F7F5F0" />
            )}
            {pattern.includes("spotted") && (
              <g fill={secondary} fillOpacity="0.8">
                <ellipse cx="94" cy="68" rx="11" ry="8" />
                <ellipse cx="144" cy="70" rx="10" ry="7" />
              </g>
            )}
            <circle cx="105" cy="83" r="4" fill="#1C1B18" />
            <circle cx="135" cy="83" r="4" fill="#1C1B18" />
            <circle cx="106.5" cy="81.5" r="1.2" fill="#FFFFFF" />
            <circle cx="136.5" cy="81.5" r="1.2" fill="#FFFFFF" />
            <path d="M115 92L120 97L125 92Z" fill="#B67B72" />
            <g stroke="#1C1B18" strokeOpacity="0.28" strokeWidth="1.5" strokeLinecap="round">
              <path d="M98 94L76 92" />
              <path d="M98 99L78 102" />
              <path d="M142 94L164 92" />
              <path d="M142 99L162 102" />
            </g>
          </g>
        ) : (
          <g>
            <path
              d="M84 62C66 64 60 88 64 114C78 112 86 96 90 78Z"
              fill={primary}
              stroke={isVeryLight ? "#C8C1B6" : "none"}
              strokeWidth={isVeryLight ? "1.5" : "0"}
            />
            <path
              d="M156 62C174 64 180 88 176 114C162 112 154 96 150 78Z"
              fill={primary}
              stroke={isVeryLight ? "#C8C1B6" : "none"}
              strokeWidth={isVeryLight ? "1.5" : "0"}
            />
            <path
              d="M66 158C66 122 88 104 120 104C152 104 174 122 174 158Z"
              fill={primary}
              stroke={isVeryLight ? "#C8C1B6" : "none"}
              strokeWidth={isVeryLight ? "1.5" : "0"}
            />
            <path
              d="M98 158C98 134 107 118 120 118C133 118 142 134 142 158Z"
              fill={secondary}
            />
            <ellipse
              cx="120"
              cy="82"
              rx="38"
              ry="34"
              fill={primary}
              stroke={isVeryLight ? "#C8C1B6" : "none"}
              strokeWidth={isVeryLight ? "1.5" : "0"}
            />
            {pattern.includes("bicolor") && (
              <path
                d="M120 50C128 62 134 86 142 106L98 106C106 86 112 62 120 50Z"
                fill="#F7F5F0"
                fillOpacity="0.88"
              />
            )}
            {pattern.includes("mixed") && (
              <g fill={secondary} fillOpacity="0.65">
                <ellipse cx="99" cy="69" rx="11" ry="8" transform="rotate(-14 99 69)" />
                <ellipse cx="141" cy="84" rx="10" ry="11" transform="rotate(18 141 84)" />
              </g>
            )}
            <ellipse cx="120" cy="96" rx="20" ry="14" fill={secondary} />
            <ellipse cx="120" cy="90" rx="7" ry="5" fill="#1C1B18" />
            <path
              d="M112 100C116 105 124 105 128 100"
              stroke="#1C1B18"
              strokeWidth="2"
              strokeLinecap="round"
            />
            <circle cx="105" cy="78" r="4" fill="#1C1B18" />
            <circle cx="135" cy="78" r="4" fill="#1C1B18" />
            <circle cx="106.5" cy="76.5" r="1.2" fill="#FFFFFF" />
            <circle cx="136.5" cy="76.5" r="1.2" fill="#FFFFFF" />
          </g>
        )}
      </svg>

      {!compact && (
        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between text-[11px] font-medium text-[#5C5952]">
          <span className="truncate font-mono">{animal.filename}</span>
          <span className="shrink-0 flex items-center gap-1.5">
            <span>{animal.coatColor}</span>
            <span
              className="inline-block w-2.5 h-2.5 rounded-full border border-black/20"
              style={{ backgroundColor: primary }}
              aria-hidden="true"
            />
          </span>
        </div>
      )}
    </div>
  );
}
