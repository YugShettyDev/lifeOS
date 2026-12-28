import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { isValidHex, normalizeHex } from "../../utils/color";
import { SpectrumPicker } from "./SpectrumPicker";

interface ColorPickerProps {
  value: string;
  onChange: (hex: string) => void;
  label?: string;
  compact?: boolean;
}

export function ColorPicker({ value, onChange, label, compact = false }: ColorPickerProps) {
  const [draft, setDraft] = useState(normalizeHex(value));
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<{ top: number; left: number }>({ top: 120, left: 120 });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setDraft(normalizeHex(value));
  }, [value]);

  const computePosition = () => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const popW = 264;
    const popH = 310;
    const left = Math.max(12, Math.min(window.innerWidth - popW - 12, rect.right - popW));
    const spaceBelow = window.innerHeight - rect.bottom;
    const top =
      spaceBelow > popH + 12
        ? rect.bottom + 8
        : Math.max(12, rect.top - popH - 8);
    setCoords({ top, left });
  };

  useEffect(() => {
    if (!open) return;
    computePosition();
    const onDown = (e: MouseEvent) => {
      if (
        popoverRef.current?.contains(e.target as Node) ||
        triggerRef.current?.contains(e.target as Node)
      ) {
        return;
      }
      setOpen(false);
    };
    const onScroll = () => setOpen(false);
    window.addEventListener("mousedown", onDown);
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("resize", onScroll);
    };
  }, [open]);

  const handleText = (val: string) => {
    setDraft(val);
    if (isValidHex(val)) {
      onChange(normalizeHex(val));
    }
  };

  const norm = normalizeHex(value);

  return (
    <div className={`flex items-center gap-2 ${compact ? "" : "justify-between"}`}>
      {label && <span className="text-xs font-medium text-ink/85">{label}</span>}
      <div className="flex items-center gap-1.5 rounded-xl bg-elevated/80 px-1.5 py-1 ring-1 ring-borderline/60 transition focus-within:ring-accent/60">
        <button
          ref={triggerRef}
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="h-5 w-5 shrink-0 rounded-lg shadow-inner ring-1 ring-black/15 transition hover:scale-105"
          style={{ backgroundColor: norm }}
          title="Open full-spectrum color picker"
          aria-label="Open color picker"
        />
        <input
          type="text"
          value={draft}
          onChange={(e) => handleText(e.target.value)}
          onBlur={() => setDraft(norm)}
          maxLength={7}
          spellCheck={false}
          className={`bg-transparent font-mono text-[11px] font-medium uppercase tracking-wide text-ink outline-none ${
            compact ? "w-[62px]" : "w-[68px]"
          }`}
        />
      </div>

      {typeof document !== "undefined" &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={popoverRef}
                initial={{ opacity: 0, scale: 0.94, y: -4 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.94, y: -4 }}
                transition={{ duration: 0.14 }}
                style={{ top: coords.top, left: coords.left }}
                className="fixed z-[120] w-[264px] rounded-2xl bg-card/95 p-3.5 shadow-[0_24px_60px_-16px_rgba(0,0,0,0.45)] ring-1 ring-borderline/80 backdrop-blur-2xl"
              >
                <SpectrumPicker value={norm} onChange={onChange} compact />
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
