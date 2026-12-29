import React, { useEffect, useState } from "react";
import {
  ArchiveRestore,
  Bell,
  Clock,
  Download,
  DownloadCloud,
  Eraser,
  FolderOpen,
  Gamepad2,
  Palette,
  RefreshCcw,
  RotateCcw,
  Save,
  Shield,
  Tag,
  Trash2,
  Upload,
} from "lucide-react";
import { useApp } from "../../context/AppContext";
import type { DataInfo, ThemeColors } from "../../types";
import {
  createManualBackup,
  exportDataJson,
  getStorageInfo,
  importDataJson,
  isTauriEnvironment,
  openDataFolder,
  restoreBackupByName,
  sendDesktopNotification,
} from "../../utils/storage";
import {
  checkForAppUpdate,
  downloadAndInstallUpdate,
  getCurrentAppVersion,
  type UpdateCheckResult,
} from "../../utils/updater";
import { ColorPicker } from "../ui/ColorPicker";
import { ConfirmDialog } from "../ui/ConfirmDialog";

const COLOR_KEYS: Array<{ key: keyof ThemeColors; label: string }> = [
  { key: "canvas", label: "Canvas Background" },
  { key: "card", label: "Card Surface" },
  { key: "elevated", label: "Elevated Surface" },
  { key: "border", label: "Border Lines" },
  { key: "text", label: "Primary Text" },
  { key: "muted", label: "Muted Text" },
  { key: "accent", label: "Primary Accent" },
  { key: "secondary", label: "Secondary Accent" },
  { key: "clay", label: "Warm Clay" },
  { key: "success", label: "Success / Survived" },
  { key: "danger", label: "Danger / Alert" },
];

export function SettingsView() {
  const {
    data,
    resolvedColors,
    setSkin,
    overrideThemeColor,
    resetCustomThemeColors,
    saveNewSkin,
    deleteSkin,
    setColorStudioOpen,
    matchThemeToCover,
    clearCoverImage,
    updateSettings,
    setCategoryModalOpen,
    updateTracker,
    deleteTracker,
    replaceAllData,
    resetToBlankCanvas,
    resetToStarterPreset,
    pushToast,
  } = useApp();

  const [storageInfo, setStorageInfo] = useState<DataInfo | null>(null);
  const [confirmBlank, setConfirmBlank] = useState(false);
  const [confirmStarter, setConfirmStarter] = useState(false);
  const [newThemeName, setNewThemeName] = useState("");
  const [newThemeMode, setNewThemeMode] = useState<"light" | "dark">("light");
  const [appVersion, setAppVersion] = useState("1.5.0");
  const [checkingUpdate, setCheckingUpdate] = useState(false);
  const [updateResult, setUpdateResult] = useState<UpdateCheckResult | null>(null);
  const [installingUpdate, setInstallingUpdate] = useState(false);
  const [updateProgress, setUpdateProgress] = useState<number | null>(null);

  const refreshStorageInfo = async () => {
    const info = await getStorageInfo();
    setStorageInfo(info);
  };

  useEffect(() => {
    refreshStorageInfo();
    getCurrentAppVersion().then(setAppVersion);
  }, []);

  const handleCheckUpdate = async () => {
    setCheckingUpdate(true);
    const res = await checkForAppUpdate();
    setUpdateResult(res);
    setCheckingUpdate(false);
    if (res.available && res.version) {
      pushToast(`Update v${res.version} is available!`, "accent");
    } else if (res.unsupportedInBrowser) {
      pushToast("Update checks run inside the installed desktop app.", "info");
    } else if (res.error) {
      pushToast(`Update check failed: ${res.error}`, "danger");
    } else {
      pushToast(`You're on the latest version (v${res.currentVersion}).`, "success");
    }
  };

  const handleInstallUpdate = async () => {
    setInstallingUpdate(true);
    setUpdateProgress(0);
    try {
      await downloadAndInstallUpdate((pct) => setUpdateProgress(pct));
    } catch (err) {
      setInstallingUpdate(false);
      pushToast(`Update failed: ${err instanceof Error ? err.message : String(err)}`, "danger");
    }
  };

  const handleExport = async () => {
    try {
      const ok = await exportDataJson(data);
      if (ok) pushToast("Exported LifeOS JSON backup.", "success");
    } catch (err) {
      pushToast(`Export failed: ${String(err)}`, "danger");
    }
  };

  const handleImport = async () => {
    try {
      const imported = await importDataJson();
      if (imported) replaceAllData(imported, "Imported LifeOS data successfully.");
    } catch (err) {
      pushToast(`Import failed: ${String(err)}`, "danger");
    }
  };

  const handleManualBackup = async () => {
    try {
      await createManualBackup();
      await refreshStorageInfo();
      pushToast("Created manual snapshot in backups folder.", "success");
    } catch (err) {
      pushToast(String(err), "danger");
    }
  };

  const handleRestoreBackup = async (name: string) => {
    try {
      const restored = await restoreBackupByName(name);
      replaceAllData(restored, `Restored backup: ${name}`);
    } catch (err) {
      pushToast(`Restore failed: ${String(err)}`, "danger");
    }
  };

  const handleTestNotification = async () => {
    await sendDesktopNotification(
      "LifeOS Notification Test",
      "Native desktop notifications are connected and ready.",
      true
    );
    pushToast("Sent test notification.", "info");
  };

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-4">
      {/* Theme Gallery & Custom Theme Builder */}
      <section className="surface-card rounded-[22px] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Palette className="h-4 w-4 text-accent" />
            <div>
              <h2 className="text-[15px] font-semibold tracking-tight text-ink">
                Themes & Full-Spectrum Studio
              </h2>
              <p className="text-[11px] text-muted">
                Create, name, save, and switch custom themes across the full OKLCH / RGB spectrum.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {Object.keys(data.settings.customColors).length > 0 && (
              <button
                type="button"
                onClick={resetCustomThemeColors}
                className="flex items-center gap-1 rounded-full bg-elevated/70 px-3 py-1.5 text-xs text-muted hover:text-ink"
              >
                <RotateCcw className="h-3 w-3" />
                <span>Reset</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setColorStudioOpen(true)}
              className="accent-btn flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold shadow-sm transition hover:brightness-105"
            >
              <Palette className="h-3.5 w-3.5" />
              <span>Open Floating Studio</span>
            </button>
          </div>
        </div>

        {/* All saved themes (built-in + custom named) */}
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {data.skins.map((skin) => {
            const active = skin.id === data.settings.activeSkinId;
            return (
              <div
                key={skin.id}
                className={`group relative flex flex-col rounded-2xl p-4 text-left transition ${
                  active ? "ring-2 ring-accent shadow-md" : "ring-1 ring-borderline/60 hover:ring-borderline"
                }`}
                style={{ backgroundColor: skin.colors.canvas }}
              >
                <button
                  type="button"
                  onClick={() => setSkin(skin.id)}
                  className="flex flex-col text-left"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="truncate text-xs font-bold"
                      style={{ color: skin.colors.text }}
                    >
                      {skin.name}
                    </span>
                    <div className="flex items-center gap-1">
                      {skin.isCustom && (
                        <span
                          className="rounded px-1.5 py-0.5 font-mono text-[8.5px] font-bold uppercase"
                          style={{
                            backgroundColor: `${skin.colors.accent}28`,
                            color: skin.colors.accent,
                          }}
                        >
                          Custom
                        </span>
                      )}
                      <span
                        className="rounded px-1.5 py-0.5 font-mono text-[9px] uppercase"
                        style={{
                          backgroundColor: skin.colors.card,
                          color: skin.colors.muted,
                        }}
                      >
                        {skin.mode}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex gap-1.5">
                    {[
                      skin.colors.card,
                      skin.colors.elevated,
                      skin.colors.accent,
                      skin.colors.secondary,
                      skin.colors.clay,
                    ].map((c, i) => (
                      <span
                        key={i}
                        className="h-5 flex-1 rounded-lg ring-1 ring-black/10"
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </button>
                {skin.isCustom && (
                  <button
                    type="button"
                    onClick={() => deleteSkin(skin.id)}
                    className="absolute right-2 top-2 rounded-lg p-1 opacity-0 transition group-hover:opacity-100"
                    style={{ backgroundColor: skin.colors.card, color: skin.colors.danger }}
                    title="Delete custom theme"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Save current palette as a brand-new named theme */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveNewSkin(newThemeName || "My Custom Theme", newThemeMode, resolvedColors);
            setNewThemeName("");
          }}
          className="mt-5 flex flex-wrap items-center gap-2.5 rounded-2xl bg-elevated/50 p-3.5"
        >
          <input
            value={newThemeName}
            onChange={(e) => setNewThemeName(e.target.value)}
            placeholder="Name a new theme from the colors below (e.g. Kyoto Fog, Espresso)…"
            className="min-w-[220px] flex-1 rounded-xl bg-card px-3.5 py-2 text-xs text-ink placeholder:text-muted/65 outline-none ring-1 ring-borderline/50 focus:ring-accent"
          />
          <select
            value={newThemeMode}
            onChange={(e) => setNewThemeMode(e.target.value as "light" | "dark")}
            className="rounded-xl bg-card px-3 py-2 text-xs text-ink outline-none ring-1 ring-borderline/50"
          >
            <option value="light">Light Base</option>
            <option value="dark">Dark Base</option>
          </select>
          <button
            type="submit"
            className="accent-btn rounded-xl px-4 py-2 text-xs font-semibold shadow-sm transition hover:brightness-105"
          >
            Save as New Theme
          </button>
        </form>

        {/* Full Spectrum Token Overrides */}
        <div className="mt-4 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {COLOR_KEYS.map(({ key, label }) => (
            <div key={key} className="rounded-xl bg-elevated/45 px-3 py-2">
              <ColorPicker
                label={label}
                value={resolvedColors[key]}
                onChange={(hex) => overrideThemeColor(key, hex)}
              />
            </div>
          ))}
        </div>
      </section>

      {/* Behavior, Rollover, Game Mode & Notifications */}
      <div className="grid gap-4 lg:grid-cols-2">
        <section className="surface-card flex flex-col gap-4 rounded-2xl p-5">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-accent" />
            <h2 className="text-sm font-bold text-ink">Day Rollover & System Logic</h2>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-borderline/80 bg-elevated/35 px-4 py-3">
            <div>
              <div className="text-xs font-semibold text-ink">Card Surface Style</div>
              <div className="text-[11px] text-muted">
                Solid matte (razor sharp) or subtle frosted vibrancy over cover colors.
              </div>
            </div>
            <div className="flex rounded-xl bg-card p-1 ring-1 ring-borderline/50">
              {(["solid", "frosted"] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateSettings({ surfaceStyle: st })}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold capitalize transition ${
                    (data.settings.surfaceStyle ?? "solid") === st
                      ? "accent-btn"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {(data.settings.coverPalette?.length ?? 0) > 0 && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-borderline/80 bg-elevated/35 px-4 py-3">
              <div className="flex items-center gap-1.5">
                {data.settings.coverPalette!.map((hex) => (
                  <span
                    key={hex}
                    className="h-5 w-5 rounded-md ring-1 ring-black/15"
                    style={{ backgroundColor: hex }}
                    title={hex}
                  />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => matchThemeToCover()}
                  className="accent-btn rounded-lg px-3 py-1 text-xs font-semibold"
                >
                  Match Cover
                </button>
                <button
                  type="button"
                  onClick={clearCoverImage}
                  className="rounded-lg bg-card px-2.5 py-1 text-xs text-danger ring-1 ring-borderline/60"
                >
                  Remove Cover
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between rounded-xl border border-borderline/80 bg-elevated/35 px-4 py-3">
            <div>
              <div className="text-xs font-semibold text-ink">Day Rollover Hour</div>
              <div className="text-[11px] text-muted">
                Late-night study before this hour counts toward the current day.
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => updateSettings({ rolloverHour: 0 })}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs transition ${
                  data.settings.rolloverHour === 0
                    ? "bg-accent text-canvas font-semibold"
                    : "border border-borderline bg-card text-muted hover:text-ink"
                }`}
              >
                12 AM
              </button>
              <button
                type="button"
                onClick={() => updateSettings({ rolloverHour: 4 })}
                className={`rounded-lg px-2.5 py-1 font-mono text-xs transition ${
                  data.settings.rolloverHour === 4
                    ? "bg-accent text-canvas font-semibold"
                    : "border border-borderline bg-card text-muted hover:text-ink"
                }`}
              >
                4 AM
              </button>
              <input
                type="number"
                min={0}
                max={12}
                value={data.settings.rolloverHour}
                onChange={(e) =>
                  updateSettings({ rolloverHour: Math.max(0, Math.min(12, Number(e.target.value))) })
                }
                className="w-12 rounded-lg border border-borderline bg-card px-2 py-1 text-center font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-borderline/80 bg-elevated/35 px-4 py-3">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-semibold text-ink">
                <Gamepad2 className="h-3.5 w-3.5 text-accent" />
                <span>Game Mode (Ranks, XP & Credits)</span>
              </div>
              <div className="text-[11px] text-muted">
                Toggle off for a quiet, distraction-free productivity tool.
              </div>
            </div>
            <button
              type="button"
              onClick={() => updateSettings({ gameMode: !data.settings.gameMode })}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition ${
                data.settings.gameMode
                  ? "bg-accent text-canvas"
                  : "border border-borderline bg-card text-muted"
              }`}
            >
              {data.settings.gameMode ? "ON" : "OFF"}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1 rounded-xl border border-borderline/80 bg-elevated/35 p-3">
              <span className="text-[11px] font-medium text-muted">Consistency Threshold (%)</span>
              <input
                type="number"
                min={50}
                max={100}
                value={data.settings.consistencyThreshold}
                onChange={(e) =>
                  updateSettings({
                    consistencyThreshold: Math.max(50, Math.min(100, Number(e.target.value))),
                  })
                }
                className="rounded-lg border border-borderline bg-card px-2.5 py-1 font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </label>
            <label className="flex flex-col gap-1 rounded-xl border border-borderline/80 bg-elevated/35 p-3">
              <span className="text-[11px] font-medium text-muted">Urge Shield (seconds)</span>
              <input
                type="number"
                min={10}
                max={300}
                value={data.settings.urgeShieldSeconds}
                onChange={(e) =>
                  updateSettings({
                    urgeShieldSeconds: Math.max(10, Math.min(300, Number(e.target.value))),
                  })
                }
                className="rounded-lg border border-borderline bg-card px-2.5 py-1 font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </label>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-borderline/80 bg-elevated/35 px-4 py-3">
            <div className="flex items-center gap-2">
              <Bell className="h-4 w-4 text-secondary" />
              <div>
                <div className="text-xs font-semibold text-ink">Desktop Notifications</div>
                <div className="text-[11px] text-muted">Alert when a Focus sprint ends.</div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleTestNotification}
                className="rounded-lg border border-borderline bg-card px-2.5 py-1 text-[11px] text-muted hover:text-ink"
              >
                Test
              </button>
              <button
                type="button"
                onClick={() =>
                  updateSettings({ notificationsEnabled: !data.settings.notificationsEnabled })
                }
                className={`rounded-lg px-3 py-1 text-xs font-bold transition ${
                  data.settings.notificationsEnabled
                    ? "bg-success text-white"
                    : "border border-borderline bg-card text-muted"
                }`}
              >
                {data.settings.notificationsEnabled ? "ON" : "OFF"}
              </button>
            </div>
          </div>
        </section>

        {/* Local-First Storage & Rolling Backups */}
        <section className="surface-card flex flex-col gap-3.5 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Save className="h-4 w-4 text-success" />
              <h2 className="text-sm font-bold text-ink">Local JSON Persistence & Backups</h2>
            </div>
            <span className="rounded-md bg-elevated px-2 py-0.5 font-mono text-[10px] text-muted">
              {isTauriEnvironment() ? "Tauri std::fs" : "Browser preview"}
            </span>
          </div>

          {storageInfo && (
            <div className="rounded-xl border border-borderline/70 bg-elevated/35 p-3 font-mono text-[11px] text-muted">
              <div className="truncate text-ink">{storageInfo.data_path}</div>
              <div className="mt-1 flex items-center justify-between">
                <span>{(storageInfo.size_bytes / 1024).toFixed(1)} KB</span>
                <button
                  type="button"
                  onClick={() => openDataFolder()}
                  className="flex items-center gap-1 text-accent hover:underline"
                >
                  <FolderOpen className="h-3 w-3" />
                  <span>Open Folder</span>
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleExport}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-borderline bg-elevated/60 py-2 text-xs font-semibold text-ink transition hover:border-accent/50"
            >
              <Download className="h-3.5 w-3.5 text-accent" />
              <span>Export JSON</span>
            </button>
            <button
              type="button"
              onClick={handleImport}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-borderline bg-elevated/60 py-2 text-xs font-semibold text-ink transition hover:border-accent/50"
            >
              <Upload className="h-3.5 w-3.5 text-secondary" />
              <span>Import JSON</span>
            </button>
            {isTauriEnvironment() && (
              <button
                type="button"
                onClick={handleManualBackup}
                className="col-span-2 flex items-center justify-center gap-1.5 rounded-xl border border-success/40 bg-success/10 py-2 text-xs font-semibold text-success transition hover:bg-success/20"
              >
                <Shield className="h-3.5 w-3.5" />
                <span>Create Snapshot Backup Now</span>
              </button>
            )}
          </div>

          {storageInfo && storageInfo.backups.length > 0 && (
            <div>
              <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-muted">
                <span>Daily Rolling Backups ({storageInfo.backups.length})</span>
                <button
                  type="button"
                  onClick={refreshStorageInfo}
                  className="hover:text-ink"
                >
                  <RefreshCcw className="h-3 w-3" />
                </button>
              </div>
              <div className="flex max-h-36 flex-col gap-1.5 overflow-y-auto pr-1">
                {storageInfo.backups.slice(0, 8).map((b) => (
                  <div
                    key={b.name}
                    className="flex items-center justify-between rounded-lg border border-borderline/70 bg-elevated/30 px-2.5 py-1.5 text-[11px]"
                  >
                    <span className="truncate font-mono text-muted">
                      {b.date_label} · {(b.size_bytes / 1024).toFixed(1)} KB
                    </span>
                    <button
                      type="button"
                      onClick={() => handleRestoreBackup(b.name)}
                      className="flex items-center gap-1 text-accent hover:underline"
                    >
                      <ArchiveRestore className="h-3 w-3" />
                      <span>Restore</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-auto grid grid-cols-2 gap-2 border-t border-borderline/70 pt-3">
            <button
              type="button"
              onClick={() => setConfirmStarter(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-borderline py-2 text-xs font-medium text-muted transition hover:bg-elevated hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restore Starter</span>
            </button>
            <button
              type="button"
              onClick={() => setConfirmBlank(true)}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-danger/40 bg-danger/10 py-2 text-xs font-semibold text-danger transition hover:bg-danger/20"
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>Blank Canvas</span>
            </button>
          </div>
        </section>
      </div>

      {/* App Updates & Auto-Updater */}
      <section className="surface-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-5">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent/15 text-accent">
            <DownloadCloud className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-bold text-ink">App Updates</h2>
              <span className="rounded-md bg-elevated px-2 py-0.5 font-mono text-[10px] font-semibold text-muted">
                v{appVersion}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-muted">
              {updateResult?.available && updateResult.version
                ? `Version v${updateResult.version} is ready to install. Your local data stays safe.`
                : updateResult?.error
                ? `Could not check right now: ${updateResult.error}`
                : updateResult?.unsupportedInBrowser
                ? "Automatic updates run inside the native Windows desktop app."
                : "Checks GitHub Releases automatically on launch for signed updates."}
            </p>
            {installingUpdate && (
              <div className="mt-2 w-60">
                <div className="mb-1 flex justify-between font-mono text-[10px] text-accent">
                  <span>Downloading & installing...</span>
                  <span>{updateProgress !== null ? `${updateProgress}%` : "..."}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-elevated">
                  <div
                    className="h-full rounded-full bg-accent transition-all"
                    style={{ width: `${updateProgress ?? 50}%` }}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {updateResult?.available ? (
            <button
              type="button"
              disabled={installingUpdate}
              onClick={handleInstallUpdate}
              className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-canvas transition hover:brightness-105 disabled:opacity-60"
            >
              {installingUpdate ? "Installing..." : `Install v${updateResult.version} & Restart`}
            </button>
          ) : (
            <button
              type="button"
              disabled={checkingUpdate}
              onClick={handleCheckUpdate}
              className="flex items-center gap-1.5 rounded-xl border border-borderline bg-elevated/70 px-3.5 py-2 text-xs font-semibold text-ink transition hover:border-accent/50 disabled:opacity-60"
            >
              <RefreshCcw className={`h-3.5 w-3.5 ${checkingUpdate ? "animate-spin" : ""}`} />
              <span>{checkingUpdate ? "Checking..." : "Check for Updates"}</span>
            </button>
          )}
        </div>
      </section>

      {/* Category & Tracker Managers */}
      <section className="surface-card rounded-2xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-ink">Categories & Trackers Directory</h2>
            <p className="text-[11px] text-muted">
              Every tracker and category is fully editable, recolorable, or removable.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setCategoryModalOpen(true)}
            className="flex items-center gap-1.5 rounded-xl border border-borderline bg-elevated px-3 py-1.5 text-xs font-semibold text-ink hover:border-accent/50"
          >
            <Tag className="h-3.5 w-3.5 text-accent" />
            <span>Open Category Manager</span>
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-2">
          {data.trackers.map((t) => (
            <div
              key={t.id}
              className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-borderline/80 bg-elevated/35 px-3.5 py-2.5"
            >
              <div className="flex items-center gap-2.5">
                <span
                  className="h-3 w-3 rounded-full"
                  style={{ backgroundColor: t.color }}
                />
                <div>
                  <div className="text-xs font-semibold text-ink">{t.name}</div>
                  <div className="font-mono text-[10px] text-muted">
                    {t.isColdTurkey
                      ? "Cold Turkey Module"
                      : `${t.mode.toUpperCase()} ${t.goal} ${t.unit} · ${t.visualStyle}`}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <ColorPicker
                  value={t.color}
                  onChange={(hex) => updateTracker(t.id, { color: hex })}
                  compact
                />
                <label className="flex items-center gap-1.5 text-[11px] text-muted">
                  <input
                    type="checkbox"
                    checked={t.countsForConsistency}
                    onChange={(e) =>
                      updateTracker(t.id, { countsForConsistency: e.target.checked })
                    }
                    className="h-3.5 w-3.5"
                  />
                  <span>Consistency</span>
                </label>
                {!t.isColdTurkey && (
                  <label className="flex items-center gap-1.5 text-[11px] text-muted">
                    <input
                      type="checkbox"
                      checked={t.pinned}
                      onChange={(e) => updateTracker(t.id, { pinned: e.target.checked })}
                      className="h-3.5 w-3.5"
                    />
                    <span>Pinned</span>
                  </label>
                )}
                <button
                  type="button"
                  onClick={() => deleteTracker(t.id)}
                  className="rounded-lg p-1.5 text-muted hover:bg-danger/15 hover:text-danger"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={confirmBlank}
        title="Reset to Blank Canvas?"
        description="This clears all starter tasks, categories, trackers, projects, rewards, and logs so you can build LifeOS completely from scratch. Export a JSON backup first if you want to keep your current data."
        confirmLabel="Clear to Blank Canvas"
        danger
        onConfirm={() => {
          resetToBlankCanvas();
          setConfirmBlank(false);
        }}
        onCancel={() => setConfirmBlank(false)}
      />

      <ConfirmDialog
        open={confirmStarter}
        title="Restore Starter Preset?"
        description="Replaces current workspace data with the default LifeOS starter configuration (Categories, 5 Trackers, Timer Presets, College Backlog Boss Fight, and Reward Shop)."
        confirmLabel="Restore Starter"
        onConfirm={() => {
          resetToStarterPreset();
          setConfirmStarter(false);
        }}
        onCancel={() => setConfirmStarter(false)}
      />
    </div>
  );
}
