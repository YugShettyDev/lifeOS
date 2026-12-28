import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { DownloadCloud, RefreshCw, X } from "lucide-react";
import { checkForAppUpdate, downloadAndInstallUpdate } from "../../utils/updater";
import { isTauriEnvironment } from "../../utils/storage";
import { useApp } from "../../context/AppContext";

export function UpdateBanner() {
  const { pushToast } = useApp();
  const [availableVersion, setAvailableVersion] = useState<string | null>(null);
  const [releaseNotes, setReleaseNotes] = useState<string | undefined>(undefined);
  const [dismissed, setDismissed] = useState(false);
  const [installing, setInstalling] = useState(false);
  const [progress, setProgress] = useState<number | null>(null);

  useEffect(() => {
    if (!isTauriEnvironment()) return;
    let active = true;
    const timer = window.setTimeout(() => {
      checkForAppUpdate()
        .then((res) => {
          if (!active || !res.available || !res.version) return;
          setAvailableVersion(res.version);
          setReleaseNotes(res.body);
        })
        .catch(() => {
          // Silent background check
        });
    }, 4000);
    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, []);

  const handleInstall = async () => {
    setInstalling(true);
    setProgress(0);
    try {
      await downloadAndInstallUpdate((pct) => setProgress(pct));
    } catch (err) {
      setInstalling(false);
      pushToast(`Update failed: ${err instanceof Error ? err.message : String(err)}`, "danger");
    }
  };

  return (
    <AnimatePresence>
      {availableVersion && !dismissed && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-4 left-4 z-[82] w-[320px] overflow-hidden rounded-2xl border border-accent/50 bg-card/95 p-4 shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-accent/15 text-accent">
                <DownloadCloud className="h-4 w-4" />
              </div>
              <div>
                <div className="text-xs font-bold text-ink">
                  Update v{availableVersion} Available
                </div>
                <div className="text-[10px] text-muted">
                  Your local data stays untouched.
                </div>
              </div>
            </div>
            {!installing && (
              <button
                type="button"
                onClick={() => setDismissed(true)}
                className="rounded-lg p-1 text-muted hover:bg-elevated hover:text-ink"
                aria-label="Dismiss update notification"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {releaseNotes && (
            <p className="mt-2.5 line-clamp-2 text-[11px] leading-snug text-muted">
              {releaseNotes}
            </p>
          )}

          {installing ? (
            <div className="mt-3">
              <div className="mb-1 flex items-center justify-between font-mono text-[10px] text-accent">
                <span className="flex items-center gap-1.5">
                  <RefreshCw className="h-3 w-3 animate-spin" />
                  Installing update...
                </span>
                <span>{progress !== null ? `${progress}%` : "..."}</span>
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                <div
                  className="h-full rounded-full bg-accent transition-all"
                  style={{ width: `${progress ?? 50}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="mt-3 flex gap-2">
              <button
                type="button"
                onClick={handleInstall}
                className="flex-1 rounded-xl bg-accent py-1.5 text-xs font-semibold text-canvas transition hover:brightness-105"
              >
                Install & Restart
              </button>
              <button
                type="button"
                onClick={() => setDismissed(true)}
                className="rounded-xl border border-borderline px-3 py-1.5 text-xs font-medium text-muted hover:bg-elevated hover:text-ink"
              >
                Later
              </button>
            </div>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
