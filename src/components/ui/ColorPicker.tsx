import React, { useEffect, useState } from "react";
import { isValidHex, normalizeHex } from "../../utils/color";

interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  label?: string;
  compact?: boolean;
}

export function ColorPicker({ value, onChange, label, compact = false }: ColorPickerProps) {
  const [draft, setDraft] = useState(value);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleText = (val: string) => {
    setDraft(val);
    if (isValidHex(val)) {
      onChange(normalizeHex(val));
    }
  };

  return (
    <div className={`flex items-center gap-2 ${compact ? "" : "justify-between"}`}>
      {label && <span className="text-xs font-medium text-muted">{label}</span>}
      <div className="flex items-center gap-1.5 rounded-lg border border-borderline/90 bg-elevated/70 px-1.5 py-1">
        <label
          className="relative flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-md border border-white/15"
          style={{ backgroundColor: normalizeHex(value) }}
          title="Pick HEX color"
        >
          <input
            type="color"
            value={normalizeHex(value)}
            onChange={(e) => {
              const norm = normalizeHex(e.target.value);
              setDraft(norm);
              onChange(norm);
            }}
            className="h-8 w-8 cursor-pointer opacity-0"
          />
        </label>
        <input
          type="text"
          value={draft}
          onChange={(e) => handleText(e.target.value)}
          onBlur={() => setDraft(normalizeHex(value))}
          maxLength={7}
          spellCheck={false}
          className={`bg-transparent font-mono text-[11px] uppercase tracking-wide text-ink outline-none ${
            compact ? "w-[62px]" : "w-[68px]"
          }`}
        />
      </div>
    </div>
  );
}
