import React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useApp } from "../../context/AppContext";

export function FloatingRewards() {
  const { floatingRewards, toasts } = useApp();

  return (
    <>
      {/* Kinetic +XP / +CR floating popups */}
      <div className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
        <AnimatePresence>
          {floatingRewards.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 8, scale: 0.85 }}
              animate={{ opacity: 1, y: -46, scale: 1.05 }}
              exit={{ opacity: 0, y: -82, scale: 0.92 }}
              transition={{ duration: 1.2, ease: "easeOut" }}
              style={{
                left: Math.min(Math.max(item.x ?? 400, 90), window.innerWidth - 150),
                top: Math.max(item.y ?? 200, 72),
                color: item.color,
              }}
              className="fixed -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-card/90 px-3 py-1 font-mono text-xs font-semibold shadow-lg backdrop-blur-md"
            >
              {item.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      {/* Subtle status toasts */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-[85] flex flex-col items-end gap-2">
        <AnimatePresence>
          {toasts.map((toast) => {
            const borderClass =
              toast.tone === "success"
                ? "border-success/50"
                : toast.tone === "danger"
                ? "border-danger/50"
                : toast.tone === "accent"
                ? "border-accent/50"
                : "border-borderline";
            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 16, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.96 }}
                transition={{ duration: 0.2 }}
                className={`rounded-xl border ${borderClass} bg-card/95 px-3.5 py-2 text-xs font-medium text-ink shadow-xl backdrop-blur-md`}
              >
                {toast.text}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </>
  );
}
